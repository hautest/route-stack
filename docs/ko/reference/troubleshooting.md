# 트러블슈팅 {#troubleshooting}

## iOS Safari에서 가장자리 스와이프 뒤에 페이지가 튐 {#ios-safari-two-swipes}

Safari의 뒤로 가기 스와이프가 스택의 스와이프와 동시에 동작하고, 페이지에서는 Safari 쪽을 끌 수 없습니다. 앱의 웹뷰가 아니라 Safari에서만 생깁니다. 왼쪽 가장자리에서 밀면 Safari가 페이지 스냅샷으로 뒤로 가기 미리보기를 보여 줍니다. 그동안 스택은 Screen을 띄우고 window를 스크롤합니다. Safari가 실제 페이지로 돌아오면 페이지가 스냅샷과 달라서 튀어 보입니다.

Safari에서는 스택의 스와이프를 끄고 제스처를 Safari에 맡겨야 합니다.

```tsx
const inSafari =
  typeof navigator !== "undefined" &&
  (/iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent))) && // iPadOS Safari는 Mac UA를 보냄
  /Safari\//.test(navigator.userAgent) && // WKWebView에는 "Safari/"가 없음
  !matchMedia("(display-mode: standalone)").matches;

<Stack swipe={inSafari ? false : undefined}>
```

이 조건은 iOS의 Chrome과 Firefox에도 걸립니다. 두 브라우저에도 같은 스와이프가 있습니다. `undefined`는 기본값을 쓰므로 Android에서는 계속 꺼져 있습니다.

홈 화면에 추가한 웹앱(`display-mode: standalone`)에는 Safari 스와이프가 없습니다. 그래서 거기서는 스택의 스와이프를 그대로 켜 둡니다.

## 뒤로 가기 제스처 뒤에 Screen이 슬라이드 없이 바뀜 {#the-screen-changes-without-a-slide-after-a-back-gesture}

브라우저가 페이지를 직접 슬라이드했기 때문에 스택이 한 번 더 슬라이드하지 않습니다. 정상 동작입니다. 자세한 내용은 [브라우저가 그리는 뒤로 가기 제스처](/ko/guide/swipe-back#browser-drawn-back)에 있습니다.

## 슬라이드가 시작될 때 캐러셀이나 스크롤 영역이 깜빡임 (iOS) {#a-carousel-or-scroller-flashes-when-a-slide-starts-ios}

그 요소가 자기 레이어에 따로 그려지고 있습니다. 어떤 요소가 그런지는 Safari Web Inspector의 Layers 탭에서 볼 수 있습니다. `[data-stack-animating]` 아래에서 이를 꺼야 합니다. 자세한 내용은 [스크롤과 레이어](/ko/guide/scroll-and-layers#elements-on-their-own-layer-data-stack-animating)에 있습니다.

## Screen이 조금 내려간 채로 도착함 (iOS 16.1~26) {#arrives-scrolled}

조금만 스크롤한 Screen에서 push하거나 뒤로 가면, 다음 Screen이 그만큼 내려간 채로 보입니다.

WebKit 버그이고 iOS 27에서 고쳐졌습니다. 웹뷰 위쪽을 덮는 영역(Safari의 상태 표시줄 등)이 있으면, 페이지가 그 높이보다 덜 내려가 있을 때 맨 위로 가는 스크롤이 무시됩니다. Safari에서는 피할 방법이 없습니다. Android는 해당하지 않습니다.

웹뷰 앱에서는 위쪽 content inset을 두지 않으면 생기지 않습니다. 페이지가 상태 표시줄 밑까지 그려지므로, 위쪽 여백은 페이지에서 `env(safe-area-inset-top)`으로 줍니다(`viewport-fit=cover` 필요).

```tsx
// react-native-webview: 기본값이 "never"입니다. 다른 값으로 바꾸지 마세요.
<WebView contentInsetAdjustmentBehavior="never" />
```

```swift
// WKWebView
webView.scrollView.contentInsetAdjustmentBehavior = .never
```

## 긴 페이지에서 뒤로 가기가 늦게 시작됨 {#back-starts-late-on-a-long-page}

뒤로 가기의 첫 프레임은 보관된 Screen의 레이아웃을 다시 계산할 때까지 기다립니다. 긴 목록에는 `content-visibility: auto`를 쓰면 됩니다. 자세한 내용은 [스크롤과 레이어](/ko/guide/scroll-and-layers#long-lists)에 있습니다.

React Router에서는 뒤로 가기도 돌아갈 Screen의 loader를 기다립니다. 데이터 캐싱이나 스트리밍으로 이 시간을 줄일 수 있습니다. 자세한 내용은 [더 빠른 내비게이션](/ko/guide/routers#faster-navigation)에 있습니다.

## 스택 위 헤더가 튐 {#a-header-above-the-stack-jumps}

`<Stack>` 위에 일반 흐름으로 놓인 헤더는 window와 함께 스크롤됩니다. 슬라이드 중에는 이 window가 레이어 뒤에서 움직입니다. 그래서 두 Screen의 스크롤 위치가 다르면 헤더가 갑자기 나타나거나 사라집니다. 헤더를 `position: fixed`로 바꾸고 Screen에 여백을 주거나, 스택 안으로 옮기면 됩니다. 자세한 내용은 [스크롤과 레이어](/ko/guide/scroll-and-layers#outside-the-stack)에 있습니다.

## Screen이 엉뚱한 곳으로 슬라이드하거나 사라짐 {#screens-slide-to-the-wrong-place-or-vanish}

슬라이드 중에 두 Screen은 `position: fixed` 레이어가 되어 뷰포트를 기준으로 놓입니다. 그런데 CSS 규칙상 아래 속성 중 하나가 걸린 요소는 그 안쪽 fixed 요소의 기준(containing block)이 됩니다. 그러면 레이어가 그 요소를 기준으로 놓이고 그 요소와 함께 스크롤됩니다.

`transform`(`translate`, `scale`, `rotate` 포함), `perspective`, `filter`, `backdrop-filter`, 이 중 하나를 지정한 `will-change`, `contain: paint | layout | strict | content`

`<Stack>`의 조상에 이런 속성이 생기는 흔한 경우는 다음과 같습니다.

- 앱 래퍼에 넣은 `transform: translateZ(0)`나 `will-change: transform` 같은 "GPU 가속" 핵
- transform을 남겨 두는 페이지 전환 래퍼(Framer Motion `motion.div`)
- modal이 열렸을 때 뒤 페이지에 거는 `filter: blur()`
- 확대나 기기 미리보기용으로 앱 전체에 거는 `transform: scale()`

개발 모드에서는 첫 슬라이드가 시작될 때 콘솔 경고로 그 조상과 속성을 알려 줍니다. 그 속성을 지우거나 스택을 그 요소 밖으로 옮기면 됩니다. Screen 안쪽 요소나 스택 옆 요소의 transform은 괜찮습니다.

## 전환이 두 개 동시에 재생됨 {#two-transitions-play-at-once}

라우터의 View Transition이 켜져 있습니다. React Router의 `viewTransition`과 TanStack의 `defaultViewTransition`을 꺼야 합니다. 자세한 내용은 [라우터](/ko/guide/routers)에 있습니다.

## Next.js: 쿼리가 바뀌어도 슬라이드하지 않음 {#next-js-a-query-change-does-not-slide}

`/items?id=1`에서 `/items?id=2`로 push해도 같은 Screen에 머뭅니다. `instrumentation-client.ts`가 없기 때문입니다. 개발 모드에서는 콘솔에 경고가 나옵니다. 다음 파일을 추가해야 합니다.

```ts
// instrumentation-client.ts
export { onRouterTransitionStart } from "route-stack/next";
```

## Next.js: "Functions cannot be passed directly to Client Components" {#next-js-functions-cannot-be-passed-directly-to-client-components}

`animate`, `swipe` 함수, `sameScreen`을 Server Component(`layout.tsx`)에서 넘겼습니다. 스택을 Client Component로 감싸야 합니다. 자세한 내용은 [라우터](/ko/guide/routers#next-js-app-router)에 있습니다.

## modal이나 toast가 다음 Screen 위에 남음 {#portal-stays}

React 19.2에서는 Screen 안에서 portal로 렌더한 요소가 Screen이 숨겨진 뒤에도 페이지에 남습니다([React #35000](https://github.com/facebook/react/issues/35000)). Screen에서 `<body>`로 띄운 modal, toast, 메뉴를 열어 둔 채 이동하면 다음 Screen 위에 남습니다. 19.3으로 올리거나, 이동하기 전에 이런 요소를 닫으면 됩니다.

## 탭에 이전 Screen의 제목이 보임 {#title-stays}

React 19.2에서는 Screen 안에서 렌더한 `<title>`, `<meta>`, `<link>`가 Screen이 숨겨져도 제거되지 않습니다. React 19는 이 요소들을 `<head>`로 올리므로, 문서에 보관된 Screen의 제목이 보일 수 있습니다. 19.3으로 올리거나, 이 요소들을 스택 밖에서 설정하면 됩니다.

## 스택이 하는 일 기록하기 {#seeing-what-the-stack-does}

디버그 로그를 켜고 이벤트를 확인합니다. 자세한 내용은 [API](/ko/reference/api#debug-log)에 있습니다. `late-scroll`은 슬라이드가 끝났을 때 window가 들어온 Screen의 위치에 있지 않았다는 뜻입니다. 슬라이드 중에 다른 무언가가 window를 스크롤한 것입니다.
