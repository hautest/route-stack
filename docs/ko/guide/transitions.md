# 전환 애니메이션 {#transitions}

전환은 한 Screen이 다른 Screen으로 바뀔 때 두 Screen이 재생하는 keyframe입니다. route-stack은 프리셋 세 가지를 제공합니다.

| 프리셋     | 모양                                                                                                                                | 시간  | easing                         |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- | ----- | ------------------------------ |
| `ios`      | UIKit 내비게이션 push. 새 Screen이 이전 Screen 위로 슬라이드해 들어오고, 이전 Screen은 왼쪽으로 30% 움직이며 어두워집니다           | 350ms | `ease`                         |
| `android`  | Android 14+ 액티비티 전환. 새 Screen이 10% 위치에서 슬라이드해 들어오며 초반에 페이드 인하고, 이전 Screen은 왼쪽으로 10% 움직입니다 | 450ms | `cubic-bezier(0.2, 0, 0, 1)`   |
| `material` | Material shared axis X. 두 Screen이 30px 움직이며 크로스페이드합니다                                                                | 300ms | `cubic-bezier(0.4, 0, 0.2, 1)` |

**기본값은 Android에서 `android`, 그 밖에서 `ios`입니다.** 프리셋은 플랫폼에 묶여 있지 않습니다. Android에서 `ios`를 넘겨도 되고, 그 반대도 됩니다.

<PhoneDemo preset="material" />

## 이동마다 전환 고르기 {#choosing-with-animate}

`animate`는 Screen이 바뀔 때마다 실행되고, 재생할 전환을 반환합니다. 전환이 없으면 `false`를 반환합니다.

```tsx
import { ios, material } from "route-stack";

<Stack
  animate={(from, to, direction) => {
    if (to.startsWith("/tabs/")) return false; // 탭 전환: 슬라이드 없음
    if (to.startsWith("/settings")) return material;
    return ios;
  }}
>
```

스택은 멈춰 있을 때도 스와이프 백을 시작해도 되는지 확인하려고 이 함수를 호출합니다. 그러니 부수 효과 없이 가볍게 만들어야 합니다.

| 인자        | 값                                |
| ----------- | --------------------------------- |
| `from`      | 떠나는 Screen의 경로(쿼리 포함)   |
| `to`        | 도착하는 Screen의 경로(쿼리 포함) |
| `direction` | `"push"`, `"back"`, `"replace"`   |

- 브라우저의 앞으로 가기 버튼은 `"push"`입니다. 다시 보이는 Screen이 슬라이드해 들어옵니다.
- `history.go(-3)`은 `"back"` 한 번입니다.
- 스와이프 백도 `animate(from, to, "back")`을 씁니다. 여기서 `false`를 반환하면 그 Screen 쌍에서는 스와이프도 꺼집니다.
- `false`여도 Screen은 바뀌고, 떠난 Screen은 보관됩니다.

## 전환 직접 만들기 {#your-own-transition}

전환은 데이터입니다. keyframe은 push에서 정방향으로, 뒤로 가기에서 역방향으로 재생됩니다. 자체 `back`이 있는 전환은 `back`을 씁니다.

```ts check
import type { Transition } from "route-stack";

export const fade: Transition = {
  duration: 250,
  easing: "ease-out",
  enter: [{ opacity: 0 }, { opacity: 1 }],
  leave: [{ opacity: 1 }, { opacity: 0 }],
  enterOnTop: true,
};
```

| 필드         | 뜻                                                                                                                  |
| ------------ | ------------------------------------------------------------------------------------------------------------------- |
| `duration`   | 애니메이션 길이(밀리초). 스와이프 중 손을 떼면 남은 거리와 관계없이 나머지를 이 길이 전체에 걸쳐 재생합니다         |
| `easing`     | 재생되는 슬라이드(push, 뒤로 가기, 손을 뗀 뒤 남은 스와이프)의 CSS easing. 손가락을 따라갈 때는 선형으로 움직입니다 |
| `enter`      | push에서 들어오는 Screen의 keyframe                                                                                 |
| `leave`      | push에서 나가는 Screen의 keyframe                                                                                   |
| `shade`      | 선택. 아래 Screen을 어둡게 하는 검은 레이어의 keyframe(`opacity`만)                                                 |
| `shadow`     | 선택. 슬라이드 중 위 Screen에 적용하는 고정 `box-shadow`                                                            |
| `enterOnTop` | 들어오는 Screen을 나가는 Screen 위에 그릴지 여부                                                                    |
| `back`       | 선택. 뒤로 가기에서 정방향으로 재생할 자체 `enter` / `leave` / `shade`                                              |

`back`을 지정하지 않으면 뒤로 가기는 push 애니메이션을 거꾸로 재생합니다. 돌아오는 Screen에는 `leave`가, 떠나는 Screen에는 `enter`가 끝에서 처음 방향으로 재생됩니다.

`back`을 지정했지만 그 안에 `shade`가 없으면 뒤로 가기에는 shade가 없습니다. push의 `shade`로 대신하지 않습니다.

keyframe은 [Web Animations](https://developer.mozilla.org/docs/Web/API/Web_Animations_API) keyframe입니다. 애니메이션할 수 있는 CSS 속성은 모두 쓸 수 있습니다. 성능은 속성마다 다릅니다.

| 속성                                                                        | 실행 위치   | 비용                                                                                     |
| --------------------------------------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------- |
| `transform`(`translate`, `scale`, `rotate`), `opacity`                      | 합성 스레드 | 페이지가 바빠도 부드럽습니다. ProMotion iPhone에서 120Hz입니다                           |
| `filter`, `clip-path`, `border-radius`, `background-color`, `box-shadow` 등 | 메인 스레드 | 프레임마다 화면 크기의 레이어를 다시 그립니다. 저사양 폰에서는 프레임이 빠질 수 있습니다 |
| `width`, `height`, `top`, `left`, `margin` 등                               | 메인 스레드 | 프레임마다 Screen 레이아웃을 다시 계산합니다. 피해야 합니다                              |

- 프리셋은 `transform`과 `opacity`만 씁니다.
- `shadow`는 위 레이어의 고정 스타일이며, 애니메이션되지 않습니다.
- 뒤로 가기에서도 레이어는 push 때와 같은 순서로 쌓입니다. `enterOnTop`이면 push 때 들어온 Screen이 계속 위에 있습니다.
