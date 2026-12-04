# 스크롤과 레이어 {#scroll-layers}

스택은 Screen마다 window 스크롤 위치를 저장합니다. 슬라이드하는 동안에는 두 Screen을 `position: fixed` 레이어로 겹쳐 놓습니다.

## Screen별 스크롤 위치 {#scroll-is-per-screen}

Screen마다 스크롤 위치를 따로 기억합니다. 목록을 절반쯤 스크롤하고 떠났다가 돌아오면 여전히 절반쯤에 있습니다.

- 새 Screen은 맨 위에서 시작합니다. URL에 `#id`가 있으면 그 요소에서 시작합니다.
- 라우터의 스크롤 복원은 켜 두어도 됩니다. 단, TanStack Start에서는 [설정을 바꿔야 합니다](/ko/guide/routers#tanstack-router).
- 페이지 안의 스크롤 영역(`overflow: auto` 요소)도 위치가 유지됩니다.
- 같은 Screen 안에서 이동하면(`/page`에서 `/page#section`으로 갔다가 돌아오면) 스크롤이 복원되지 않습니다. 브라우저 기본 `#` 앵커 이동은 [지원하지 않습니다](/ko/reference/limitations#routers).

## 헤더와 탭바 배치하기 {#outside-the-stack}

공용 헤더와 탭바는 `position: fixed`로 두거나, 스택 안에 넣어 Screen과 함께 슬라이드하게 합니다.

```tsx
<>
  <header style={{ position: "fixed", top: 0, left: 0, right: 0 }}>…</header>
  <Stack>
    <Outlet />
  </Stack>
</>
```

| 스택 밖 요소                              | 슬라이드 중                                                                                                                                            |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `position: fixed`                         | 제자리에 그대로 있습니다. **이 방식을 권장합니다.**                                                                                                    |
| `position` 없이 스택 위에 둔 요소(헤더)   | 두 Screen의 스크롤 위치가 다르면 슬라이드가 시작되거나 끝날 때 갑자기 나타나거나 사라집니다.                                                           |
| `position` 없이 스택 아래에 둔 요소(푸터) | 슬라이드 중에는 Screen에 가려지고, 끝나면 다시 보입니다.                                                                                               |
| `position: sticky`                        | 붙기 전에는 `position` 없는 요소처럼, 붙은 동안에는 fixed처럼 동작합니다.                                                                              |
| 스택 위의 `position: relative`            | `z-index`가 있으면 Screen 위에 그려집니다. 없으면 `position` 없는 요소와 같습니다.                                                                     |
| 스택 아래의 `position: relative`          | Screen 위에 그려집니다.                                                                                                                                |
| `position: absolute`                      | `z-index`가 있으면 Screen 위에 그려지고, 없으면 가려집니다. window와 함께 스크롤되어서, 두 Screen의 스크롤 위치가 다르면 갑자기 나타나거나 사라집니다. |

스택 위에 둔 헤더가 튀면 [트러블슈팅](/ko/reference/troubleshooting#a-header-above-the-stack-jumps)을 확인하십시오.

- Screen 안에서 `z-index`를 아무리 높여도 스택 밖 요소 위로는 올라가지 않습니다. 스택 루트에 `isolation: isolate`가 지정되기 때문입니다.
- `<Stack>`의 조상에 `transform` 같은 속성이 있으면 Screen이 엉뚱한 곳으로 슬라이드하거나 사라집니다. [트러블슈팅](/ko/reference/troubleshooting#screens-slide-to-the-wrong-place-or-vanish)을 확인하십시오.
- portal로 띄운 modal과 toast는 슬라이드 중에도 제자리에 있습니다. 화면을 이동할 때 닫으려면 앱에서 직접 닫아야 합니다.

## 슬라이드 중의 모습 {#how-a-slide-looks}

A에서 B로 이동하는 모습입니다. 파란 테두리는 `position: fixed` 레이어입니다.

<SlideLayers />

- Screen 안의 `position: fixed` 요소(떠 있는 버튼, 탭바)는 뷰포트가 아니라 자기 레이어를 기준으로 제자리에 있습니다.
- 스택 옆에 사이드바 같은 요소가 있으면, 왼쪽으로 밀려나는 Screen이 그 위를 지나갑니다. 사이드바를 위에 두려면 `position: fixed`나, `z-index`를 준 `position: relative`로 만듭니다.
- 떠나는 Screen은 `inert`라서 탭, 포커스, 키보드 입력을 받지 않습니다.
- 들어오는 Screen은 포커스는 받지만(`autoFocus`, effect 안의 `focus()`) 탭은 받지 않습니다. 포커스 때문에 입력란까지 스크롤되면 슬라이드는 그 위치에서 끝납니다.
- 슬라이드 중에는 스택 위의 터치와 휠이 아무것도 스크롤하지 않습니다. 스택 밖 요소(fixed 탭바, 사이드바)는 그대로 동작합니다.
- 레이어 배경은 스택 루트부터 위로 올라가며 처음 만나는 배경(`body`, `html` 등)을 씁니다.
- 레이어 뒤에서 window가 스크롤되므로, window의 `scroll` 리스너에 이 움직임이 잡힙니다. `data-stack-animating`이 붙어 있는 동안에는 무시하면 됩니다. 이유는 [스크롤 위치 미리 맞추기](/ko/how-it-works/overview#scrolling-ahead)에 있습니다.

## iOS에서 깜빡임 막기 {#elements-on-their-own-layer-data-stack-animating}

iOS에서는 WebKit이 자기 레이어에 따로 그리는 요소(합성 레이어)가 슬라이드가 시작될 때 1~2프레임 비어 보입니다([WebKit 버그 310087](https://bugs.webkit.org/show_bug.cgi?id=310087)). 스택은 슬라이드하는 두 Screen에 `data-stack-animating`을 붙입니다. 이 속성 아래에서는 그 요소들을 따로 그리지 않게 해야 합니다.

```css
[data-stack-animating] .carousel {
  overflow-x: hidden;
  will-change: auto;
}
```

WebKit은 다음 요소를 자기 레이어에 따로 그립니다.

- `translate3d()`, `translateZ()`, `rotateX()`, `rotateY()`, `matrix3d()`
- 3D transform과 함께 쓴 `perspective`, `transform-style: preserve-3d`, `backface-visibility: hidden`
- `will-change: transform`, `will-change: opacity`, `will-change: filter`
- 실행 중인 `transform`, `opacity`, `filter` 애니메이션이나 transition
- `filter`, `backdrop-filter`
- 내용이 넘치는 `overflow: auto`, `overflow: scroll`
- `<video>`, `<canvas>`, `<iframe>`(경우에 따라)

이 요소 위에 그려지는 요소나, 이 요소의 부모 중 transform, `opacity`, `filter`가 있는 요소도 따로 그려질 수 있습니다. Safari Web Inspector의 Layers 탭에서 각 레이어와 그 이유를 볼 수 있습니다.

`hidden`으로 바꾼 스크롤 영역도 `scrollLeft`를 유지합니다. 아무것도 움직이지 않습니다.

위 항목을 JavaScript로 인라인 스타일로 지정하면 이 방법으로 끌 수 없습니다. Screen 안의 요소에는 인라인으로 지정하면 안 됩니다.

## 긴 목록 {#long-lists}

아주 긴 목록이 있는 Screen은 뒤로 가기가 시작될 때 한 박자 늦을 수 있습니다. 그럴 때는 목록 행의 CSS에 다음 두 줄을 넣습니다. 화면 밖에 있는 행은 브라우저가 그리지 않고 건너뜁니다.

```css
.feed-item {
  /* 목록 행의 클래스 */
  content-visibility: auto;
  contain-intrinsic-size: auto 120px; /* 건너뛴 행의 높이. 대략 행 하나의 높이로 */
}
```

## 요소 id {#element-ids}

보관된 Screen은 DOM에 남아 있습니다. 그래서 두 Screen에 같은 `id`가 있을 수 있습니다(상품 페이지 두 개에 각각 `id="price"`). 가장 최근 Screen이 DOM에서 가장 앞에 렌더되므로, `getElementById`, `<label for>`, `#anchor`는 현재 Screen의 요소를 찾습니다.
