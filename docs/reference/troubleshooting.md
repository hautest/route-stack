# Troubleshooting

## The page jumps after an edge swipe in iOS Safari {#ios-safari-two-swipes}

Safari's own back swipe runs at the same time as the stack's, and a page cannot turn Safari's off. This happens in Safari, not in an app's WebView. Dragging from the left edge shows Safari's back preview, a snapshot of the page, while the stack lifts the screens and scrolls the window. When Safari puts the live page back, it differs from the snapshot, and the page jumps.

Turn the stack's swipe off in Safari, and leave the gesture to Safari:

```tsx
const inSafari =
  typeof navigator !== "undefined" &&
  (/iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent))) && // iPadOS Safari sends a Mac UA
  /Safari\//.test(navigator.userAgent) && // WKWebView has no "Safari/"
  !matchMedia("(display-mode: standalone)").matches;

<Stack swipe={inSafari ? false : undefined}>
```

The check also matches Chrome and Firefox on iOS, which have the same swipe. `undefined` keeps the default, so Android stays off.

A web app added to the home screen (`display-mode: standalone`) has no Safari swipe, so the stack's stays on there.

## The screen changes without a slide after a back gesture

The browser slid the page itself, so the stack does not slide it a second time. This is expected. See [Back gestures the browser draws](/guide/swipe-back#browser-drawn-back).

## A carousel or scroller flashes when a slide starts (iOS)

The element is drawn on its own layer; Safari Web Inspector's Layers tab shows which elements are. Turn that off under `[data-stack-animating]`. See [Scroll & Layers](/guide/scroll-and-layers#elements-on-their-own-layer-data-stack-animating).

## A screen arrives scrolled a little down (iOS 16.1 to 26) {#arrives-scrolled}

After a push or a back from a screen scrolled only a little, the next screen shows scrolled by the same amount.

This is a WebKit bug, fixed in iOS 27. When something covers the top of the WebView (the status bar in Safari), a scroll to the top is dropped while the page is scrolled less than its height. In Safari there is no way around it. Android is not affected.

In a WebView app, give the WebView no top content inset and it does not happen. The page then draws under the status bar, so pad its top with `env(safe-area-inset-top)` (needs `viewport-fit=cover`).

```tsx
// react-native-webview: "never" is the default. Keep it.
<WebView contentInsetAdjustmentBehavior="never" />
```

```swift
// WKWebView
webView.scrollView.contentInsetAdjustmentBehavior = .never
```

## Back starts late on a long page

The first frame of a back waits for the kept screen to be laid out again. Use `content-visibility: auto` on long lists: see [Scroll & Layers](/guide/scroll-and-layers#long-lists).

With React Router, back also waits for the loaders of the screen it returns to. Data caching or streaming shortens that wait. See [Faster navigation](/guide/routers#faster-navigation).

## A header above the stack jumps

A header in the normal flow above `<Stack>` scrolls with the window, which moves behind the layers during a slide. When the two screens sit at different scroll positions, the header pops in or out. Make it `position: fixed` and pad the screens, or move it inside the stack. See [Scroll & Layers](/guide/scroll-and-layers#outside-the-stack).

## Screens slide to the wrong place or vanish

During a slide both screens are `position: fixed` layers, placed on the viewport. By a CSS rule, an element with any of these properties becomes the containing block of its fixed descendants instead, so the layers are placed — and scrolled — relative to it:

`transform` (and `translate`, `scale`, `rotate`), `perspective`, `filter`, `backdrop-filter`, `will-change` naming any of them, `contain: paint | layout | strict | content`.

Common sources on an ancestor of `<Stack>`:

- a "GPU acceleration" hack such as `transform: translateZ(0)` or `will-change: transform` on an app wrapper;
- a page-transition wrapper (Framer Motion `motion.div`) that keeps a transform;
- `filter: blur()` on the page behind an open modal;
- a whole-app `transform: scale()` for zoom or a device preview.

In development the stack warns in the console when the first slide starts, naming the ancestor and the property. Remove the property, or move the stack out of that element. Transforms inside the screens, or on elements next to the stack, are fine.

## Two transitions play at once

A router View Transition is on. Turn off React Router `viewTransition` and TanStack `defaultViewTransition`. See [Routers](/guide/routers).

## Next.js: a query change does not slide

A push from `/items?id=1` to `/items?id=2` stays on the same screen. `instrumentation-client.ts` is missing. In development the console says so. Add it:

```ts
// instrumentation-client.ts
export { onRouterTransitionStart } from "route-stack/next";
```

## Next.js: "Functions cannot be passed directly to Client Components"

`animate`, a `swipe` function or `sameScreen` was passed from a Server Component (`layout.tsx`). Wrap the stack in a Client Component: see [Routers](/guide/routers#next-js-app-router).

## A modal or toast stays over the next screen {#portal-stays}

On React 19.2, a portal rendered inside a screen stays on the page after the screen is hidden ([React #35000](https://github.com/facebook/react/issues/35000)). A modal, toast or menu portaled to `<body>` from a screen left open stays over the next one. Upgrade to 19.3, or close such overlays before navigating away.

## The tab shows a previous screen's title {#title-stays}

On React 19.2, a `<title>`, `<meta>` or `<link>` rendered inside a screen is not removed when the screen is hidden. React 19 hoists them to `<head>`, so the document can show a kept screen's title. Upgrade to 19.3, or set them outside the stack.

## Logging what the stack does {#seeing-what-the-stack-does}

Set the debug log and watch the events: see [API](/reference/api#debug-log). `late-scroll` means the window was not where the arriving screen sits when a slide ended. Something else scrolled it during the slide.
