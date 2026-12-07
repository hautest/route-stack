# 제약 {#limitations}

## 요구 사항 {#requirements}

- React 19.2 이상이 필요합니다. **19.3을 권장합니다.** 19.2에는 보관된 Screen과 관련된 버그가 두 가지 있습니다. [portal이 남는 문제](/ko/reference/troubleshooting#portal-stays)와 [제목이 남는 문제](/ko/reference/troubleshooting#title-stays)입니다.
- 19.2 미만에는 정식 `<Activity>`가 없습니다. 스택은 이것으로 Screen을 보관하므로 19.2 미만에서는 동작하지 않습니다.
- [라우터](/ko/guide/routers) 표에 있는 버전보다 낮은 라우터는 지원하지 않습니다. 어댑터는 그 버전에 맞춰 만들고 확인했습니다. TanStack Router 어댑터는 TanStack이 history에 쓰는 `__TSR_key`를 읽습니다. Next 15에 들어 있는 React에는 `Activity`가 없습니다.
- 해시 라우터(`createHashRouter`, hash history)와 메모리 라우터는 동작하지 않습니다. 해시 라우터는 경로를 `#` 뒤에 두고, 스택은 이를 같은 Screen으로 봅니다. 메모리 라우터는 `window.history`를 건드리지 않습니다.

## 레이아웃 {#layout}

- `<Stack>`의 조상 요소에 `transform` 같은 속성이 있으면 Screen이 엉뚱한 곳으로 슬라이드하거나 사라집니다. 자세한 내용은 [트러블슈팅](/ko/reference/troubleshooting#screens-slide-to-the-wrong-place-or-vanish)에 있습니다.
- `<Stack>`은 문서당 하나만 둡니다. 스택 중첩은 지원하지 않습니다.

## 라우터 {#routers}

- 브라우저 history 하나를 그대로 따릅니다. 탭마다 따로 쌓는 스택이나 modal 안의 스택은 지원하지 않습니다.
- `#` 앵커 이동은 **지원하지 않습니다**. `<a href="#comments">`, `location.hash`, `location.replace("#comments")`를 쓴 뒤에는 뒤로 가기나 스와이프가 무엇을 보여 줄지 보장하지 않습니다. 스택이 이런 항목을 같은 주소의 다른 항목과 구분하지 못하기 때문입니다. 스와이프가 꺼진 채로 남을 수 있고, 같은 앵커를 다시 방문하면 예전 Screen이 나올 수 있습니다. 대신 `element.scrollIntoView()`로 스크롤하면 됩니다. history 항목을 만들지 않습니다.
  - 개발 모드에서는 콘솔에 경고가 한 번 나옵니다.
  - 라우터가 `pushState`로 처리하는 링크는 해당하지 않습니다.
- 라우터의 View Transition은 꺼야 합니다. 자세한 내용은 [라우터](/ko/guide/routers)에 있습니다.
- Next.js의 intercepting route와 parallel route(`@modal`)는 **지원하지 않습니다**. 피드에서 사진을 modal로 열면 pathname이 바뀝니다. 그래서 스택은 피드와 modal을 포함한 레이아웃 전체를 새 Screen으로 push합니다. 이를 지원하려면 어댑터가 modal 슬롯과 페이지를 구분해야 하는데, Next는 이 정보를 공개하지 않습니다. 이런 modal은 컴포넌트 상태로 열거나, `?photo=` replace처럼 같은 Screen에 머무는 이동으로 열면 됩니다. 자세한 내용은 [새 Screen의 기준](/ko/guide/screens#what-is-a-new-screen)에 있습니다.
- 자체 스택을 가진 라우터(Ionic `IonRouterOutlet`, 웹의 React Navigation)는 스택과 충돌합니다. 이전 페이지를 붙잡아 두는 페이지 전환(Framer Motion `AnimatePresence`)도 마찬가지입니다. 스택과 같은 일을 하기 때문입니다.

## 전환 {#transitions}

- Screen 전체 단위로만 전환합니다. 공유 요소 전환(이미지가 커지면서 다음 페이지가 되는 효과)은 지원하지 않습니다.
- iOS에서 손가락으로 미는 동안에는 60Hz로 따라갑니다. 자세한 내용은 [웹뷰에서 쓰기](/ko/guide/webview#_120hz)에 있습니다.
- iOS에서는 스와이프가 가운데를 지날 때 한 프레임이 빠질 수 있습니다. [이유](/ko/how-it-works/overview#scrolling-ahead)

## 브라우저 {#browsers}

- 웹뷰가 아닌 iOS Safari 브라우저에서는 Safari의 가장자리 스와이프가 스택의 스와이프와 함께 동작합니다. 자세한 내용은 [트러블슈팅](./troubleshooting#ios-safari-two-swipes)에 있습니다.
- iOS 26 Safari에서는 슬라이드 중에 Safari 바 뒤쪽에 페이지 배경이 보이고, 슬라이드가 끝나면 Screen의 내용이 보입니다. Safari는 반투명한 바 뒤에 페이지를 그리지만 `position: fixed` 요소는 그리지 않습니다. 슬라이드하는 Screen이 바로 fixed 요소입니다. 웹뷰에는 이런 바가 없어서 해당하지 않습니다.
- iOS 16.1~26에서는 Screen이 맨 위가 아니라 조금 내려간 채로 도착할 수 있습니다. 웹뷰 위쪽을 덮는 영역(Safari의 상태 표시줄 등)이 있을 때, 페이지가 그 높이보다 덜 내려가 있으면 WebKit이 맨 위로 가는 스크롤을 무시합니다. 자세한 내용은 [트러블슈팅](./troubleshooting#arrives-scrolled)에 있습니다.
- 보관된 Screen은 메모리에만 있습니다. 새로고침하면 처음부터 다시 시작합니다.
- 새로고침이나 딥링크 직후의 첫 Screen 뒤에는 Screen이 없습니다. 그래서 스와이프가 없습니다. 뒤로 가기 버튼은 동작합니다.
- 왼쪽에서 오른쪽 방향만 지원합니다. 오른쪽에서 왼쪽으로 쓰는 문서에서도 스와이프는 왼쪽 가장자리에서 시작해 오른쪽으로 갑니다.
- 터치만 지원합니다. 마우스나 트랙패드로 드래그해서는 스와이프가 시작되지 않습니다.
