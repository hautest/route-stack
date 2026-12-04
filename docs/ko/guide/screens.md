# Screen {#screens-history}

Screen은 `<Stack>` 안에 있는 모든 것입니다. 한 덩어리로 슬라이드되고, 스택 밖에 있는 것은 제자리에 있습니다. history 항목마다 보여 줄 Screen이 하나 정해지고, 여러 항목이 같은 Screen을 보여 줄 수도 있습니다.

## push, replace, traverse {#push-replace-traverse}

history 이동은 Navigation API의 분류대로 세 가지입니다.

| 종류     | 동작                    | 예                                                                                  |
| -------- | ----------------------- | ----------------------------------------------------------------------------------- |
| push     | 항목 추가               | 링크, `navigate()`, `router.push()`                                                 |
| replace  | 현재 항목 교체          | `navigate(…, { replace: true })`, `router.replace()`, 리다이렉트                    |
| traverse | 이미 있는 항목으로 이동 | 뒤로/앞으로 버튼, `history.back()`, `history.go(n)`, 스와이프 백, Android 뒤로 가기 |

traverse는 이미 있는 항목으로 이동했다는 것만 알려 주고, 뒤로 갔는지 앞으로 갔는지는 알려 주지 않습니다. 그래서 스택이 방향을 직접 정합니다. 목록 → 상세 → 댓글 순서로 들어간 뒤 뒤로 가기를 누르면, 상세가 댓글보다 history에서 이전 항목이라 `back`으로 슬라이드합니다. 거기서 앞으로 가기를 누르면 `push`입니다. 이 값이 `animate`에 넘어가는 `direction`입니다.

## 새 Screen의 기준 {#what-is-a-new-screen}

이동할 때마다 스택은 새 Screen을 슬라이드로 들여보낼지, 지금 Screen에 머물며 내용만 바꿀지 정합니다. 같은 Screen에 머물면 다시 마운트되지 않아서 입력창 포커스 같은 상태가 그대로 남습니다.

이 판단을 하는 함수가 `sameScreen`입니다. 이동 전 URL과 이동 후 URL을 받아, 같은 Screen이면 `true`, 새 Screen이면 `false`를 반환합니다. 따로 넘기지 않으면 route-stack에 들어 있는 `defaultSameScreen`을 쓰고, 그 규칙은 다음과 같습니다.

- push는 새 Screen입니다. `/items?id=1`에서 `/items?id=2`로 push하면 새 Screen이 들어옵니다. `/page` → `/page#section`처럼 `#`만 다르면 같은 Screen입니다.
- replace는 경로가 같으면 같은 Screen입니다. 검색창에 입력하면서 `?q=a`를 `?q=ab`로 replace하면 Screen이 그대로입니다. 다른 경로로 replace(리다이렉트)하면 새 Screen입니다.
- traverse(뒤로, 앞으로)는 그 항목이 전에 보여 준 Screen으로 돌아갑니다. 첫 번째 예에서 뒤로 가면 `id=1` Screen이 그대로 돌아옵니다. 처음 보는 항목이면 push와 같은 규칙으로 정합니다.

여기서 `#` push는 라우터가 `pushState`로 하는 push입니다. 브라우저 기본 `#` 앵커 이동은 [지원하지 않습니다](/ko/reference/limitations#routers).

## sameScreen으로 기준 바꾸기 {#same-screen}

기본 규칙이 맞지 않으면 `sameScreen` 함수를 직접 만들어 `<Stack>`의 `sameScreen` prop으로 넘깁니다. 함수는 이동 전 URL(`from`), 이동 후 URL(`to`), 이동 방식(`type`, `"push"` 또는 `"replace"`)을 받습니다.

예를 들어 상세 페이지가 `?tab=`을 push해서 탭을 바꾼다면, 기본 규칙에서는 탭을 누를 때마다 새 Screen이 슬라이드로 들어옵니다. 아래 함수는 `?tab=`만 다르면 같은 Screen에 머물고, 그 밖의 이동은 기본 규칙에 맡깁니다.

```tsx
import { defaultSameScreen, type SameScreen } from "route-stack";

const withoutTab = (url: string) => {
  const u = new URL(url, "http://_");
  u.searchParams.delete("tab");
  return u.pathname + u.search;
};

const sameScreen: SameScreen = (from, to, type) =>
  withoutTab(from) === withoutTab(to) || defaultSameScreen(from, to, type);

// <Stack sameScreen={sameScreen}>
```

- `from`과 `to`는 `/items/1?tab=info`처럼 origin을 뺀 URL입니다.
- 스택은 이동할 때 말고도 이 함수를 여러 번 호출합니다. 부수 효과 없이 URL만 비교해야 합니다.

언제 호출되는지, replace에서 `false`를 반환하면 어떻게 슬라이드되는지는 [API](/ko/reference/api#samescreen)에 있습니다.

## 보관된 Screen {#kept-screens}

떠난 Screen은 뒤로 가기로 돌아올 수 있는 동안 마운트된 채로 남습니다. 이것이 보관된 Screen입니다. 뒤로 가면 다시 불러오지 않고 떠날 때 모습 그대로 보여 줍니다.

목록에서 상세로 갔다가 뒤로 가면 이렇게 됩니다.

1. 목록에서 상세로 push하면 목록이 보관됩니다.
2. 뒤로 가면 보관해 둔 목록이 그대로 나타납니다.
3. 슬라이드가 끝나면 상세는 지워집니다. 앞으로 가기로 다시 가면 새로 렌더합니다.

replace로 바뀐 Screen은 다시 돌아갈 방법이 없어서 함께 지워집니다.

보관된 Screen에 대해 알아 둘 것:

- 보관하는 개수에는 제한이 없습니다.
- 보관된 Screen은 멈춰 있습니다. 다시 보일 때까지 스토어나 context가 바뀌어도 다시 렌더되지 않습니다. 자세한 내용은 [개요](/ko/how-it-works/overview#the-dom)에 있습니다.
- 다시 보이면 effect가 다시 실행됩니다. 그때 데이터를 새로 받을지는 앱이 정합니다.
- 메모리에만 있으므로 새로고침하면 처음부터 시작합니다.

## history 항목을 구분하는 방법 {#how-entries-are-told-apart}

스택은 history 항목마다 key와 index를 `history.state`에 저장해서 항목을 구분합니다.

- 라우터가 쓰는 state에 합쳐 넣습니다. 라우터의 필드는 그대로 남습니다.
- route-stack이 로드되기 전에 생긴 항목은 URL로 기억합니다. `#anchor` 링크로 생긴 항목도 URL로 기억합니다. 스택은 `#anchor` 링크를 지원하지 않습니다. 자세한 내용은 [제약](/ko/reference/limitations#routers)에 있습니다.
- route-stack은 첫 이동 전에 앱과 함께 로드해야 합니다. 그 전에 생긴 항목은 index를 하나로 같이 쓰므로 순서를 알 수 없습니다.
