# 어댑터 만들기 {#writing-an-adapter}

스택이 모르는 라우터는 어댑터로 연결합니다. 어댑터는 코어 `Stack`을 감싸는 작은 컴포넌트입니다.

```tsx
import { Stack as Core, type StackProps, type View } from "route-stack";

export function Stack(props: Omit<StackProps, "path">) {
  const path = useRenderedPath(); // 이번 렌더가 그리는 경로 + 쿼리
  return <Core {...props} path={path} view={() => viewOf(path)} />;
}
```

## `path` {#path}

라우터가 지금 렌더하는 페이지의 경로 **+ 쿼리**입니다. 예를 들면 `/products/12?tab=review`입니다. URL의 경로가 아닙니다. 라우터가 다음 페이지를 불러오면서 이전 페이지를 계속 렌더하는 동안에는 둘이 다릅니다. 지금 그리는 쪽을 넘겨야 합니다. Screen이 다른 페이지의 내용을 받으면 안 됩니다.

## `view()` {#view}

`view()`는 이번 렌더가 현재 history 항목에서 어떤 렌더인지 알려 줍니다. 이 정보는 라우터만 압니다.

링크를 누르면 URL은 바로 바뀝니다. 하지만 어떤 라우터는 데이터를 불러올 때까지 이전 페이지를 계속 그립니다. 스택이 URL만 보고 바꾸면 새 Screen에 이전 페이지의 내용이 나옵니다. 그래서 이런 라우터는 이번 렌더가 새 페이지인지, 아직 이전 페이지인지도 알려 줍니다. URL이 바뀌자마자 새 페이지를 그리는 라우터에는 필요 없습니다.

예를 들어 상품 페이지 `/products/12`에서 브라우저의 뒤로 가기 버튼을 누르면 URL은 바로 상품 목록 `/products`로 바뀝니다. 하지만 React Router는 목록의 loader가 끝날 때까지 상품 페이지를 계속 그립니다. 그동안 어댑터는 "아직 이전 페이지"라는 뜻으로 `"stale"`을 넘깁니다. 목록이 그려진 뒤에야 "새 페이지"라는 뜻으로 `"current"`를 넘깁니다. 스택은 `"current"`를 받았을 때 Screen을 바꿉니다.

스택은 렌더마다 한 번씩 호출하지 않고, 필요할 때 호출합니다.

- 렌더 중에는 `ahead`인지 봅니다. 현재 항목의 Screen이 다른 경로로 숨어 있으면 `current`인지도 봅니다. `stale` 렌더는 그 Screen을 다시 쓰지 않습니다.
- 커밋 때는 `current`인지 `stale`인지 봅니다.
- 스와이프의 뒤로 가기 도중 traverse가 일어나면, 한 프레임 뒤에 `held`인지 봅니다.

서버에서는 호출하지 않습니다.

```ts
type View =
  | "current"
  | "stale"
  | "held"
  | { ahead: "push" | "replace"; url: string };
```

| 값          | 반환할 때                                                                                                                     | 스택의 동작                                                                 |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `"current"` | 렌더한 내용이 현재 항목의 것                                                                                                  | 커밋합니다. 방향을 정하고 슬라이드합니다                                    |
| `"stale"`   | history는 이동했지만 라우터가 아직 떠나온 Screen을 렌더하는 중(loader, 데이터)                                                | 이번 커밋은 무시하고 다음 커밋을 기다립니다                                 |
| `"held"`    | history가 이동한 항목을 라우터가 거부함(blocker가 묻는 중)                                                                    | 스와이프의 뒤로 가기를 제자리로 되돌립니다                                  |
| `{ ahead }` | 라우터가 history에 쓰기 전에 push나 replace를 렌더함. `url`은 history에 기록될 형태의 이동 URL(절대 URL, 또는 base path 포함) | 이동 종류와 함께 `sameScreen`에 물어 새 Screen인지 같은 Screen인지 정합니다 |

`view`가 없으면 모든 렌더를 `"current"`로 봅니다. history를 먼저 쓰고 바로 새 페이지를 렌더하는 라우터에는 이것이 맞습니다.

어댑터가 없는 라우터는 코어 `Stack`에 `view`를 직접 넘길 수 있습니다.

```tsx
import { Stack } from "route-stack";

// 불러오는 동안 이전 페이지를 계속 그리는 라우터 (`router.isLoading`은 지어낸 이름)
<Stack
  path={renderedPath}
  view={() => (router.isLoading ? "stale" : "current")}
>
  {page}
</Stack>;
```

## 규칙 {#rules}

- **history가 바뀔 때마다 다시 렌더해야 합니다.** 경로가 같아도 마찬가지입니다. 가드가 뒤로 가기를 이미 보이는 Screen으로 리다이렉트하면 항목만 바뀝니다. 스택은 커밋 때 그 항목이 현재 항목임을 압니다.
- **호출될 때의 상태를 읽어야 합니다.** `view()`는 컴포넌트가 렌더된 때가 아니라 호출된 때를 기준으로 답해야 합니다.
- **traverse에는 `ahead`가 없습니다.** 뒤로 가기와 앞으로 가기에서는 어느 라우터도 렌더하기 전에 history가 먼저 이동합니다.

## 세 가지 어댑터 {#the-three-adapters}

| 어댑터          | `path`                                                | `view()`                                                                                                                                     |
| --------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| React Router    | `useLocation()`의 pathname + search                   | 렌더한 `location.key`가 `history.state.key`와 같으면 `current`, 다르면 `stale`                                                               |
| TanStack Router | outlet이 렌더하는 마지막 match                        | 라우터 자체의 key가 `history.state`와 다르면 `held`. 이동한 location이 현재 항목이고 매칭한 경로가 렌더한 경로이면 `current`, 아니면 `stale` |
| Next.js         | `usePathname()` + `useSearchParams()`, 브라우저에서만 | 이 pathname에 대한 `onRouterTransitionStart` 힌트가 있으면 `{ ahead, url }`. 없으면 경로가 현재 URL과 같을 때 `current`, 다를 때 `stale`     |

동작하는 예시는 `packages/route-stack/src/adapters/`에서 볼 수 있습니다.
