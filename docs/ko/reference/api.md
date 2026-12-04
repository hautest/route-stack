# API {#api}

## `<Stack>` {#stack}

```ts
import { Stack } from "route-stack/react-router"; // React Router
import { Stack } from "route-stack/tanstack-router"; // TanStack Router
import { Stack } from "route-stack/next"; // Next.js App Router
import { Stack } from "route-stack"; // 그 외 라우터: `path`를 넘김
```

| Prop                   | 타입                                                     | 기본값                      |
| ---------------------- | -------------------------------------------------------- | --------------------------- |
| `children`             | `ReactNode`                                              | —                           |
| `animate`              | `Animate`                                                | `defaultAnimate`            |
| `swipe`                | `SwipeMode \| ((from: string, to: string) => SwipeMode)` | `"edge"`, Android는 `false` |
| `sameScreen`           | `SameScreen`                                             | `defaultSameScreen`         |
| `enableProgressCssVar` | `boolean`                                                | `false`                     |
| `path`                 | `string`                                                 | —                           |
| `view`                 | `() => View`                                             | `() => "current"`           |

`<Stack>`은 문서당 하나만 둡니다. 어댑터의 `Stack`(`route-stack/react-router`, `/tanstack-router`, `/next`)은 `path`와 `view`를 뺀 모든 prop을 받습니다. 이 두 prop은 어댑터가 라우터에서 읽어 채웁니다.

### `children` {#children}

라우터가 렌더하는 내용입니다. 이 안의 모든 것이 Screen이 됩니다.

```tsx
<Stack>
  <Outlet />
</Stack>
```

### `animate` {#animate}

Screen이 바뀔 때마다 적용할 전환입니다. `false`를 반환하면 전환이 없습니다. **기본값은 `defaultAnimate`입니다.** 자세한 내용은 [전환 애니메이션](/ko/guide/transitions)에 있습니다.

```tsx
<Stack animate={(from, to) => (to.startsWith("/sheet") ? false : ios)}>
```

### `swipe` {#swipe}

스와이프 백을 시작할 수 있는 곳입니다. **기본값은 iOS에서는 `"edge"`이고, Android에서는 `false`입니다.**

```tsx
<Stack swipe="full">
```

값:

- `"edge"`: 보이는 Screen의 왼쪽 가장자리에서 스와이프가 시작됩니다.
- `"full"`: 보이는 Screen 어디서든 스와이프가 시작됩니다. 다만 `<textarea>`나 가로 스크롤 영역처럼 드래그를 직접 처리하는 요소에서는 스와이프가 시작되지 않습니다. 자세한 내용은 [스와이프 예외](/ko/guide/swipe-back#what-the-page-keeps)에 있습니다.
- `false`: 스와이프가 없습니다. 터치는 페이지가 받습니다.
- 함수: 뒤로 갈 때마다 정합니다. `from`은 보이는 Screen의 경로이고, `to`는 스와이프로 돌아갈 경로입니다. 함수는 위 값 중 하나를 반환합니다.

```tsx
<Stack swipe={(from) => (from.startsWith("/checkout") ? false : "full")}>
```

::: info 참고
- `animate`가 `false`를 반환하는 뒤로 가기에는 스와이프가 없습니다.
- 경로만 보고 정해야 합니다. 페이지 안의 상태가 바뀌어도 스택은 함수를 다시 호출하지 않습니다.
- Android에서 `"edge"`는 버튼 내비게이션에서만 동작합니다. 자세한 내용은 [Android](/ko/guide/swipe-back#android)에 있습니다.
:::

### `sameScreen` {#samescreen}

push나 replace 뒤에도 보이는 Screen에 머물지 정합니다. **기본값은 `defaultSameScreen`입니다.** 자세한 내용은 [sameScreen으로 기준 바꾸기](/ko/guide/screens#same-screen)에 있습니다.

- `from`과 `to`는 주소창의 URL에서 origin을 뺀 값입니다. pathname, 쿼리, `#fragment`가 들어 있고 base path도 포함합니다.
- 처음 보는 항목으로 traverse할 때는 push로 보고 묻습니다.
- 스택은 자기가 렌더하는 경로로도 이 함수를 호출합니다. 이때는 push와 replace 두 가지로 모두 묻습니다. 이 경로에는 `#fragment`도 base path도 없습니다.
- replace에서 `false`를 반환하면 새 Screen이 `replace` 방향으로 슬라이드되어 들어옵니다. 기본 제공 전환은 이를 push처럼 재생하고, 교체된 Screen은 지웁니다.

### `enableProgressCssVar` {#enableprogresscssvar}

슬라이드 중에 `<html>`에 `--route-stack-progress`를 씁니다. **기본값은 `false`입니다.** 자세한 내용은 [진행도 CSS 변수](/ko/guide/progress)에 있습니다.

### `path` {#path}

렌더한 경로와 쿼리입니다. 코어 `Stack`에서만 씁니다. 어댑터는 이 값을 알아서 채웁니다. 자세한 내용은 [어댑터 만들기](/ko/advanced/writing-an-adapter#path)에 있습니다.

```tsx
<Stack path={location.pathname + location.search}>
```

### `view` {#view}

이 렌더가 현재 history 항목에서 어떤 상태인지 알려 줍니다. 코어 `Stack`에서만 씁니다. **기본값은 `() => "current"`입니다.** 자세한 내용은 [어댑터 만들기](/ko/advanced/writing-an-adapter#view)에 있습니다.

```tsx
<Stack path={renderedPath} view={() => (router.isLoading ? "stale" : "current")}>
```

## 프리셋 {#presets}

```ts
import { ios, android, material, defaultAnimate, onAndroid } from "route-stack";
```

| Export           |                                                                                        |
| ---------------- | -------------------------------------------------------------------------------------- |
| `ios`            | `Transition`: 새 Screen이 위로 덮고, 이전 Screen은 왼쪽으로 30% 밀리며 어두워짐. 350ms |
| `android`        | `Transition`: Android 14+ 액티비티 전환. 450ms                                         |
| `material`       | `Transition`: Material shared axis X. 300ms                                            |
| `defaultAnimate` | `Animate`: Android에서는 `android`, 나머지에서는 `ios`                                 |
| `onAndroid()`    | `boolean`: 페이지가 Android에서 실행 중인지 여부                                       |

## `defaultSameScreen` {#screens}

기본 `sameScreen` 규칙입니다.

```ts
import { defaultSameScreen } from "route-stack";
```

push는 `#fragment`만 바뀔 때 같은 Screen에 머뭅니다. replace는 pathname이 같을 때 머뭅니다.

## `onRouterTransitionStart` {#next-js}

Next.js의 `instrumentation-client.ts` 훅입니다. Next가 렌더하기 전에 각 이동의 종류를 스택에 알려 줍니다.

```ts
// instrumentation-client.ts
export { onRouterTransitionStart } from "route-stack/next";
```

```ts
function onRouterTransitionStart(url: string, type: NavigationType): void;
```

다시 export만 하고 직접 호출하지는 않습니다. 자세한 내용은 [라우터](/ko/guide/routers#next-js-app-router)에 있습니다.

## 타입 {#types}

```ts
type Direction = "push" | "back" | "replace";

type Animate = (
  from: string,
  to: string,
  direction: Direction,
) => Transition | false;

interface Transition {
  duration: number;
  easing: string;
  enter: Keyframe[];
  leave: Keyframe[];
  shade?: Keyframe[];
  shadow?: string;
  enterOnTop: boolean;
  back?: Pick<Transition, "enter" | "leave" | "shade">;
}

// onRouterTransitionStart의 두 번째 인자
type NavigationType = "push" | "replace" | "traverse";

type SwipeMode = "edge" | "full" | false;

// from/to: 주소창에 보이는 pathname, 쿼리, #fragment
type SameScreen = (
  from: string,
  to: string,
  type: "push" | "replace",
) => boolean;

type View =
  | "current"
  | "stale"
  | "held"
  | { ahead: "push" | "replace"; url: string };

interface StackProps {
  // 코어 Stack 전용: 어댑터 Stack은 Omit<StackProps, "path">를 받고 값을 채움
  path: string;
  animate?: Animate;
  swipe?: SwipeMode | ((from: string, to: string) => SwipeMode);
  sameScreen?: SameScreen;
  enableProgressCssVar?: boolean;
  children: ReactNode;
}

// 코어 Stack 전용
interface AdapterProps {
  view?: () => View;
}
```

## CSS 변수 {#css-variables}

| 변수                     | 설정 위치 | 시점                                                          |
| ------------------------ | --------- | ------------------------------------------------------------- |
| `--route-stack-progress` | `<html>`  | `enableProgressCssVar`를 켰을 때 슬라이드 중. `0`부터 `1`까지 |

## Data 속성 {#data-attributes}

| 속성                   | 요소                                                                                                                        |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `data-stack-root`      | 스택 루트                                                                                                                   |
| `data-stack-screen`    | 각 Screen의 host(슬라이드가 움직이는 레이어)                                                                                |
| `data-stack-content`   | 각 Screen의 내용(React가 숨기는 요소)                                                                                       |
| `data-stack-animating` | 슬라이드 중 띄운 두 Screen. [스크롤과 레이어](/ko/guide/scroll-and-layers#elements-on-their-own-layer-data-stack-animating) |

앱이 다는 속성:

| 속성                  | 요소                                                                                                                 |
| --------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `data-stack-no-swipe` | 드래그를 스스로 처리하는 요소. 그 위에서는 스와이프가 시작되지 않음. [스와이프 백](/ko/guide/swipe-back#js-gestures) |

## 디버그 로그 {#debug-log}

`Symbol.for("route-stack.log")`에 함수를 등록하면 스택 이벤트(`commit`, `begin`, `release`, `finished`, `settle`, `blocked`, `returned`, `late-scroll`)를 받습니다.

```ts
(globalThis as Record<symbol, unknown>)[Symbol.for("route-stack.log")] = (
  event: string,
  data?: object,
) => console.debug("[route-stack]", event, data);
```
