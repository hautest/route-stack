# API

## `<Stack>` {#stack}

```ts
import { Stack } from "route-stack/react-router"; // React Router
import { Stack } from "route-stack/tanstack-router"; // TanStack Router
import { Stack } from "route-stack/next"; // Next.js App Router
import { Stack } from "route-stack"; // any other router: pass `path`
```

| Prop                   | Type                                                     | Default                      |
| ---------------------- | -------------------------------------------------------- | ---------------------------- |
| `children`             | `ReactNode`                                              | —                            |
| `animate`              | `Animate`                                                | `defaultAnimate`             |
| `swipe`                | `SwipeMode \| ((from: string, to: string) => SwipeMode)` | `"edge"`, `false` on Android |
| `sameScreen`           | `SameScreen`                                             | `defaultSameScreen`          |
| `enableProgressCssVar` | `boolean`                                                | `false`                      |
| `path`                 | `string`                                                 | —                            |
| `view`                 | `() => View`                                             | `() => "current"`            |

One `<Stack>` per document. The adapter `Stack`s (`route-stack/react-router`, `/tanstack-router`, `/next`) take every prop except `path` and `view`. They fill them from the router.

### `children`

What the router renders. Everything in it is the screen.

```tsx
<Stack>
  <Outlet />
</Stack>
```

### `animate`

The transition for each screen change, or `false` for none. **Defaults to `defaultAnimate`.** See [Transitions](/guide/transitions).

```tsx
<Stack animate={(from, to) => (to.startsWith("/sheet") ? false : ios)}>
```

### `swipe`

Where a swipe back can start. **Defaults to `"edge"` on iOS and `false` on Android.**

```tsx
<Stack swipe="full">
```

Values:

- `"edge"`: a swipe starts at the left edge of the shown screen.
- `"full"`: a swipe starts anywhere on the shown screen. On an element that handles the drag itself, such as a `<textarea>` or a horizontal scroller, a swipe does not start. See [Swipe exceptions](/guide/swipe-back#what-the-page-keeps).
- `false`: no swipe. Touches go to the page.
- A function: decides for each back. `from` is the path shown, `to` is the path
  a swipe would go back to. It returns one of the values above.

```tsx
<Stack swipe={(from) => (from.startsWith("/checkout") ? false : "full")}>
```

::: info Good to know
- A back for which `animate` returns `false` has no swipe.
- Decide by path only. State inside a page does not make the stack call the function again.
- On Android, `"edge"` works only with button navigation. See [Android](/guide/swipe-back#android).
:::

### `sameScreen`

Whether a push or replace stays on the screen shown. **Defaults to `defaultSameScreen`.** See [Changing the rule with sameScreen](/guide/screens#same-screen).

- `from` and `to` are URLs as the address bar has them, without the origin. They hold the pathname, query and `#fragment`, a base path included.
- A traverse to an entry not seen before is asked as a push.
- The stack also calls it with the path it renders, as a push and as a replace. That path has no `#fragment` nor base path.
- When it returns `false` for a replace, the new screen slides in with the `replace` direction. The built-in transitions play it as a push, and the replaced screen is dropped.

### `enableProgressCssVar`

Writes `--route-stack-progress` on `<html>` during slides. **Defaults to `false`.** See [Progress CSS Variable](/guide/progress).

### `path`

The rendered path with its query. Core `Stack` only. The adapters fill it. See [Writing an Adapter](/advanced/writing-an-adapter#path).

```tsx
<Stack path={location.pathname + location.search}>
```

### `view`

What this render is for the current history entry. Core `Stack` only. **Defaults to `() => "current"`.** See [Writing an Adapter](/advanced/writing-an-adapter#view).

```tsx
<Stack path={renderedPath} view={() => (router.isLoading ? "stale" : "current")}>
```

## Presets {#presets}

```ts
import { ios, android, material, defaultAnimate, onAndroid } from "route-stack";
```

| Export           |                                                                   |
| ---------------- | ----------------------------------------------------------------- |
| `ios`            | `Transition`: slide over, old screen 30% left and darkened, 350ms |
| `android`        | `Transition`: Android 14+ activity transition, 450ms              |
| `material`       | `Transition`: Material shared axis X, 300ms                       |
| `defaultAnimate` | `Animate`: `android` on Android, `ios` elsewhere                  |
| `onAndroid()`    | `boolean`: the page runs on Android                               |

## `defaultSameScreen` {#screens}

The default `sameScreen` rule:

```ts
import { defaultSameScreen } from "route-stack";
```

A push stays on the screen when only the `#fragment` changes, and a replace stays when the pathname is the same.

## `onRouterTransitionStart` {#next-js}

Next.js's `instrumentation-client.ts` hook. It tells the stack the kind of each navigation before Next renders it.

```ts
// instrumentation-client.ts
export { onRouterTransitionStart } from "route-stack/next";
```

```ts
function onRouterTransitionStart(url: string, type: NavigationType): void;
```

Re-export it; do not call it yourself. See [Routers](/guide/routers#next-js-app-router).

## Types {#types}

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

// the second argument of onRouterTransitionStart
type NavigationType = "push" | "replace" | "traverse";

type SwipeMode = "edge" | "full" | false;

// from/to: pathname, query and #fragment, as the address bar has them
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
  // core Stack only: the adapter Stacks take Omit<StackProps, "path"> and fill it
  path: string;
  animate?: Animate;
  swipe?: SwipeMode | ((from: string, to: string) => SwipeMode);
  sameScreen?: SameScreen;
  enableProgressCssVar?: boolean;
  children: ReactNode;
}

// core Stack only
interface AdapterProps {
  view?: () => View;
}
```

## CSS variables

| Variable                 | Set on   | When                                                    |
| ------------------------ | -------- | ------------------------------------------------------- |
| `--route-stack-progress` | `<html>` | During a slide, with `enableProgressCssVar`. `0` to `1` |

## Data attributes

| Attribute              | Element                                                                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `data-stack-root`      | The stack root                                                                                                                       |
| `data-stack-screen`    | Each screen host (the layer a slide moves)                                                                                           |
| `data-stack-content`   | Each screen's content (what React hides)                                                                                             |
| `data-stack-animating` | The two lifted screens, during a slide. [Scroll & Layers](/guide/scroll-and-layers#elements-on-their-own-layer-data-stack-animating) |

Set by the app:

| Attribute             | Element                                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------------------ |
| `data-stack-no-swipe` | An element whose drags are its own: no swipe starts on it. [Swipe Back](/guide/swipe-back#js-gestures) |

## Debug log

Set a function on `Symbol.for("route-stack.log")` to receive the stack's events (`commit`, `begin`, `release`, `finished`, `settle`, `blocked`, `returned`, `late-scroll`):

```ts
(globalThis as Record<symbol, unknown>)[Symbol.for("route-stack.log")] = (
  event: string,
  data?: object,
) => console.debug("[route-stack]", event, data);
```
