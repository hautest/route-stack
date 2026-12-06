# 개요 {#overview}

## 구성 요소 {#the-pieces}

```text
 router ──path, view()──▶ adapter ──▶ <Stack>  (React binding)
                                         │ resolve · commit
                                         ▼
 history ──push/replace/traverse──▶   Core   ◀──drag/release── swipe
                                         │
                                         ▼
                              slide: layers · aim · motion
```

| 구성 요소     | 하는 일                                                                                                                           |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **history**   | history 항목마다 key와 index를 `history.state`에 저장합니다. 각 history 항목이 어느 Screen인지, 이동이 어떤 종류인지 알려 줍니다. |
| **Core**      | 상태 머신입니다. Screen 목록, 보이는 Screen, 두 Screen 사이의 슬라이드를 관리합니다. React도 라우터도 모릅니다.                   |
| **`<Stack>`** | React 바인딩입니다. 보관된 Screen을 모두 `<Activity>` 안에 렌더하고, 렌더와 커밋을 코어에 넘깁니다.                               |
| **adapter**   | 라우터를 읽습니다. 렌더된 경로와, 그 렌더가 현재 항목의 것인지(`view()`)를 알려 줍니다.                                           |
| **slide**     | 두 Screen을 레이어로 띄우고, 그 뒤에서 window를 스크롤하고, keyframe을 재생합니다.                                                |
| **swipe**     | 왼쪽 가장자리(`swipe="full"`이면 어디서든)에서 시작한 터치를 진행도와 손 떼기로 바꿉니다. 페이지가 드래그를 가져가면 예외입니다.  |

## DOM 구조 {#the-dom}

```html
<div data-stack-root style="isolation: isolate">
  <div data-stack-screen="3">
    <!-- 현재: 최신이 맨 앞 -->
    <div data-stack-content>…</div>
    <!-- 보임 -->
  </div>
  <div data-stack-screen="1">
    <!-- 보관됨 -->
    <div data-stack-content style="display: none">…</div>
  </div>
</div>
```

- Screen마다 host `div`가 content `div`를 감쌉니다. host `div`는 슬라이드가 움직이는 레이어이고, content `div`는 React의 `<Activity>`가 숨기는 부분입니다.
- 숨은 Screen도 DOM과 React 상태를 그대로 가집니다. effect는 숨어 있는 동안 멈추고, 다시 보이면 다시 실행됩니다.
- 숨은 Screen은 다시 렌더되지 않습니다. 스택이 숨은 Screen을 suspend 상태로 두므로 앱의 업데이트가 닿지 않습니다.

## 이동 한 번의 흐름 {#one-navigation}

목록에서 상세 페이지로 push하는 경우입니다.

```text
 1  router navigates           history: push, entry 2 → new screen
 2  React renders <Stack>      resolve: this path → new screen (pending)
 3  layout effect (pre-paint)  commit: screen 2 shown, direction push
 4  slide starts               both screens lifted, window scrolled to 0 behind them
 5  slide ends                 settle: layers dropped, list hidden, unreachable screens pruned
```

2~4단계는 브라우저가 그리기 전에 일어납니다. 그래서 첫 프레임부터 두 Screen이 제자리에 있습니다.

| 경우                       | 차이                                                                                                                                                                                                      |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 뒤로 가기                  | history가 traverse라고 알립니다. 도착할 Screen은 보관된 Screen이라 2단계에서 다시 씁니다. 방향은 두 Screen의 마지막 history 항목 위치를 비교해 정합니다. 이전이면 back이고, keyframe을 거꾸로 재생합니다. |
| `animate`가 `false`를 반환 | 4단계를 건너뛰고 바로 settle합니다.                                                                                                                                                                       |
| 스와이프 백                | 4단계가 먼저 오고, 손가락 움직임에 따라 진행됩니다. 손을 떼면 스택이 `history.back()`을 호출하고, 1~3단계가 진행 중인 슬라이드 아래에서 이어집니다.                                                       |
| 슬라이드 중 다른 이동      | 진행 중인 슬라이드는 React가 이미 있는 곳에서 끝나고, 새 슬라이드가 시작됩니다.                                                                                                                           |
| 슬라이드 중 리다이렉트     | 들어오던 Screen이 바뀌고, 슬라이드는 새 Screen으로 이어집니다.                                                                                                                                            |

## 스크롤 위치 미리 맞추기 {#scrolling-ahead}

레이어는 내용을 저장된 스크롤만큼 밀어서 보여 줍니다. 실제 window 스크롤은 레이어 뒤에 있습니다. 슬라이드가 끝나기 전에 window를 도착할 Screen의 위치로 옮겨 둡니다. 그래서 레이어를 내려도 눈에 보이는 변화가 없습니다.

레이어를 내리면서 같은 프레임에 스크롤을 옮기면 iOS WebKit이 빈 프레임을 그렸습니다. 스크롤을 미리 맞추면 이 문제를 피합니다. window가 뷰포트 높이보다 덜 내려가 있으면, 맨 위로 가기 전에 뷰포트 높이만큼 내려갔다가 네 프레임 뒤에 맨 위로 갑니다. 더 일찍 가지 않는 이유는, iOS WebKit이 첫 스크롤에 대한 응답을 두 프레임 뒤에 적용하면서 그 프레임에 한 스크롤을 덮어쓰기 때문입니다. iOS Safari는 window가 상단 바 밑에 있는 동안 맨 위로 가는 스크롤을 무시하고, 화면을 어긋나게 그리기 때문입니다.

window는 다음 시점에 움직입니다.

- push와 버튼으로 뒤로 가기: 슬라이드가 시작될 때 window가 움직입니다.
- 스와이프: window가 더 가까운 Screen을 따라갑니다. 그래서 손을 뗀 뒤 어느 쪽으로 가든 window는 이미 그 위치에 있습니다. 55%를 넘으면 들어오는 Screen, 45% 미만이면 나가는 Screen을 따릅니다. iOS에서는 이렇게 움직일 때마다 프레임이 빠질 수 있습니다.

레이어 밖에서는 이런 일이 생깁니다.

- 뷰포트 높이보다 덜 내려간 상태에서 맨 위에 있는 Screen으로 슬라이드하면, 스택 위 일반 흐름에 있는 헤더가 몇 프레임 동안 보이지 않습니다.
- window의 `scroll` 리스너가 이 이동을 받습니다.

## 스와이프 백 {#a-swipe-back}

터치는 다음 순서로 스와이프가 됩니다.

1. **시작 영역.** `swipe="edge"`에서는 보이는 Screen 위, 왼쪽 끝에서 20px 안에서 터치가 시작돼야 합니다. `swipe="full"`에서는 보이는 Screen 어디서든 됩니다.
2. **시작.** 손가락이 10px 움직였고, 위아래보다 오른쪽으로 더 많이 움직였습니다. 이때도 페이지가 드래그를 가져갈 수 있습니다. 자세한 내용은 [스와이프 예외](/ko/guide/swipe-back#what-the-page-keeps)에 있습니다.
3. **손 떼기.** 터치를 시작한 곳에서 스택 오른쪽 끝까지 거리의 40%를 밀었거나, 마지막 100ms 동안 1px/ms보다 빠르게 오른쪽으로 움직였으면 뒤로 갑니다. 왼쪽으로 1px/ms보다 빠르게 튕기면 40%를 넘었어도 제자리에 남습니다.
4. **제자리.** 그 밖의 경우 Screen은 제자리로 돌아옵니다. 시스템이 터치를 가져가거나(`touchcancel`) 두 번째 손가락이 닿아도 돌아옵니다.
5. **손을 뗀 뒤.** 다음 프레임에 스택이 `history.back()`을 호출합니다. 라우터가 이것을 다른 뒤로 가기와 똑같이 처리하는 동안, 남은 슬라이드는 전환의 duration과 easing으로 재생됩니다.

### 비용 {#swipe-cost}

브라우저가 스크롤하기 전에 드래그를 가져오려고, 스택은 passive가 아닌 `touchmove` 리스너를 붙입니다. 그러면 브라우저는 스크롤을 시작하기 전에 페이지를 기다립니다. 리스너는 스와이프를 시작할 수 있는 동안에만 붙습니다.

- 돌아갈 Screen이 있습니다.
- 재생 중인 슬라이드가 없습니다.
- `swipe`와 `animate`가 그 뒤로 가기를 허용합니다.

가장자리 스와이프만 켠 경우에도 마찬가지입니다. 첫 Screen에는 리스너가 없습니다.

iPhone 15 Pro(WKWebView)와 Galaxy S24(Android WebView)에서 한 번씩 측정했습니다.

- 페이지가 유휴 상태일 때: 리스너가 없을 때만큼 빨리 스크롤이 시작됐습니다.
- 메인 스레드를 일부러 바쁘게 했을 때(80ms마다 40ms): Galaxy에서 스크롤 시작이 약 10ms 늦었습니다. iPhone에서는 차이를 측정하지 못했습니다.

## 프레임 {#frames}

- 재생되는 슬라이드(push, 뒤로 가기, 손을 뗀 뒤 남은 스와이프)는 합성 스레드가 돌리는 Web Animation입니다.
- 손가락으로 미는 동안에는 JavaScript가 프레임마다 애니메이션을 seek합니다.

iOS 웹뷰의 프레임 속도는 [웹뷰에서 쓰기](/ko/guide/webview#_120hz)에서 다룹니다.
