# 스와이프 백 {#swipe-back}

스와이프 백은 손가락으로 Screen을 밀어 뒤로 가는 기능입니다. **기본값은 iOS에서는 `"edge"`이고, Android에서는 `false`입니다.**

미는 동안 Screen이 손가락을 따라 움직이고, 그 뒤로 이전 Screen이 보입니다. 손을 떼면 뒤로 가거나 제자리로 돌아옵니다.

<PhoneDemo />

데모의 선택 상자에서 `swipe` 값을 바꿔 하나씩 해 볼 수 있습니다.

## 스와이프 시작 위치 고르기 {#the-swipe-prop}

스와이프를 시작할 수 있는 위치는 `swipe` prop으로 정합니다. 스와이프는 브라우저 안에서 JavaScript로 처리하므로, 지정한 값은 Android를 포함해 플랫폼과 상관없이 똑같이 적용됩니다.

```tsx
<Stack>                 // 생략: iOS 등은 "edge", Android는 false
<Stack swipe="edge">
<Stack swipe="full">
<Stack swipe={false}>
```

- `"edge"`: 보이는 Screen의 왼쪽 가장자리에서 스와이프가 시작됩니다.
- `"full"`: 보이는 Screen 어디서든 스와이프가 시작됩니다. 다만 `<textarea>`나 가로 스크롤 영역처럼 드래그를 직접 처리하는 요소에서는 스와이프가 시작되지 않습니다. 자세한 내용은 [스와이프 예외](#what-the-page-keeps)에 있습니다.
- `false`: 스와이프가 없습니다. 터치는 페이지가 받습니다.

## Screen별로 스와이프 정하기 {#per-screen}

`swipe`에 함수를 넘기면 Screen마다 다르게 정할 수 있습니다. `from`은 지금 보이는 Screen의 경로이고, `to`는 돌아갈 Screen의 경로입니다.

```tsx
<Stack
  swipe={(from, to) => {
    if (from.startsWith("/checkout")) return false; // 결제 중에는 끔
    if (from.startsWith("/map")) return "edge"; // 지도 드래그와 겹치지 않게
    return "full";
  }}
>
```

- 스택은 이 함수를 `<Stack>`이 렌더될 때와 스와이프가 시작될 때 호출합니다. 함수에서 외부 상태를 참조한다면 이 호출 시점을 고려해야 합니다.
- 입력 중에 떠나지 못하게 하려면 `swipe` 대신 [라우터 blocker](#routers-that-hold-a-back)를 씁니다. `swipe`는 스와이프만 끄고 뒤로 가기 버튼은 막지 못합니다.
- Next.js에서는 Client Component에서 함수를 넘겨야 합니다. 자세한 내용은 [라우터](./routers#next-js-app-router)에 있습니다.

## 스와이프 예외 {#what-the-page-keeps}

표에서 ✕는 스와이프 백이 시작되지 않고 드래그가 그 요소에 전달된다는 뜻이고, ○는 스와이프 백이 시작된다는 뜻입니다. 요소 안쪽을 터치해도 같습니다.

| 손가락 아래 요소                                                                  | `"edge"` | `"full"` |
| --------------------------------------------------------------------------------- | :------: | :------: |
| `<input type="range">`, `<video>`, `<audio>`, `role="slider"`, `role="scrollbar"` |    ✕     |    ✕     |
| `data-stack-no-swipe`를 붙인 요소                                                 |    ✕     |    ✕     |
| 텍스트 `<input>`, `<textarea>`, `<select>`, `contenteditable`                     |    ○     |    ✕     |
| `touch-action`에 `pan-x`가 없는 요소(`pan-y`, `none` 등)                          |    ○     |    ✕     |
| 왼쪽으로 더 스크롤할 수 있는 가로 스크롤 영역                                     |    ○     |    ✕     |
| 그 밖의 요소                                                                      |    ○     |    ○     |

- 스와이프는 `<Stack>` 안의 요소에서만 시작됩니다. `<body>`로 portal한 modal이나 시트처럼 `<Stack>` 밖에 렌더링된 요소에서는 시작되지 않습니다.
- `<Stack>`의 조상에 붙인 `touch-action`과 `data-stack-no-swipe`는 무시됩니다.

### JS 제스처 선언하기 {#js-gestures}

JS로 요소를 움직이는(`transform`) 캐러셀이나 드로어는 스택이 알아볼 단서가 없습니다. 선언하지 않으면 그 요소와 스와이프가 함께 움직입니다. 다음 중 하나로 선언합니다.

```css
.carousel {
  touch-action: pan-y; /* 세로 스크롤은 브라우저가, 가로 드래그는 이 요소가 처리 */
}
```

```html
<div data-stack-no-swipe>…</div>
```

대부분의 캐러셀 라이브러리(Swiper, Embla)는 `touch-action`을 이미 지정합니다. `data-stack-no-swipe`는 그 요소 위에서 가장자리 스와이프도 끕니다.

## Android에서 스와이프 켜기 {#android}

Android에는 시스템 뒤로 가기 제스처가 있어서 스와이프가 기본으로 꺼져 있습니다. 켜려면 `swipe`를 지정합니다.

- 버튼 내비게이션을 쓰는 기기에서는 `"edge"`와 `"full"` 모두 동작합니다.
- 제스처 내비게이션을 쓰는 기기에서는 가장자리 터치를 시스템이 가져갑니다. 그래서 `"full"`로 가운데에서 민 드래그만 스와이프가 됩니다. 가장자리에서 밀면 시스템 뒤로 가기가 실행되고, 이때도 뒤로 가기 전환은 재생됩니다.

## 라우터 blocker로 스와이프 붙잡기 {#routers-that-hold-a-back}

라우터가 뒤로 가기를 거부하면 화면은 슬라이드해서 제자리로 돌아갑니다. "이 페이지를 떠나시겠습니까?"라고 묻는 blocker가 한 예입니다. 그 뒤 떠나기를 고르면 별도의 뒤로 가기가 되고, 그 뒤로 가기의 전환이 재생됩니다. React Router와 TanStack Router의 blocker를 지원합니다.

## 브라우저가 그리는 뒤로 가기 제스처 {#browser-drawn-back}

iOS Safari의 가장자리 스와이프, Android Chrome의 뒤로 가기 제스처, Mac Safari의 트랙패드 스와이프는 브라우저가 뒤로 가기 애니메이션을 직접 보여 줍니다. 이때 스택은 한 번 더 슬라이드하지 않고 화면만 바꿉니다.

Safari 18 미만에서는 Safari의 스와이프 뒤에 스택이 한 번 더 슬라이드합니다.

## 함께 보기 {#see-also}

- [트러블슈팅](/ko/reference/troubleshooting#ios-safari-two-swipes): iOS Safari 브라우저 자체의 가장자리 스와이프
- [웹뷰에서 쓰기](./webview): 스와이프를 위한 앱 설정
- [스와이프 판정 방식](/ko/how-it-works/overview#a-swipe-back): 거리, 속도, 리스너 비용
