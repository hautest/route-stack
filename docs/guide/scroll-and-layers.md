# Scroll & Layers

The stack saves the window scroll of each screen, and stacks both screens as `position: fixed` layers while they slide.

## Scroll position per screen {#scroll-is-per-screen}

Each screen keeps its own scroll position. Leave a list scrolled halfway, come back, and it is still halfway.

- A new screen starts at the top. If the URL has a `#id`, it starts at that element.
- Router scroll restoration can stay on. TanStack Start [needs a setting changed](/guide/routers#tanstack-router).
- Scroll areas inside a page (`overflow: auto` elements) keep their position too.
- Moving within one screen (`/page` to `/page#section` and back) does not restore scroll. Native `#` anchor navigation is [not supported](/reference/limitations#routers).

## Placing headers and tab bars {#outside-the-stack}

Make shared headers and tab bars `position: fixed`, or put them inside the stack to slide with each screen:

```tsx
<>
  <header style={{ position: "fixed", top: 0, left: 0, right: 0 }}>…</header>
  <Stack>
    <Outlet />
  </Stack>
</>
```

| Outside element                           | During a slide                                                                                                                                                         |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `position: fixed`                         | Stays exactly in place. **Use this.**                                                                                                                                  |
| No `position`, above the stack (a header) | Pops in or out at the start or end of a slide when the two screens sit at different scroll positions.                                                                  |
| No `position`, below the stack (a footer) | Covered by the screens during the slide, shown again when it ends.                                                                                                     |
| `position: sticky`                        | Like an element with no `position` until it sticks, like fixed while stuck.                                                                                            |
| `position: relative` above the stack      | Drawn over the screens with a `z-index`. Without one, like an element with no `position`.                                                                              |
| `position: relative` below the stack      | Drawn over the screens.                                                                                                                                                |
| `position: absolute`                      | Drawn over the screens with a `z-index`, covered without one. It scrolls with the window, so it pops in or out when the two screens sit at different scroll positions. |

If a header above the stack jumps, see [Troubleshooting](/reference/troubleshooting#a-header-above-the-stack-jumps).

- However high a `z-index` inside a screen goes, it does not rise above elements outside the stack: the stack root sets `isolation: isolate`.
- With `transform` or a similar property on an ancestor of `<Stack>`, screens slide to the wrong place or vanish. See [Troubleshooting](/reference/troubleshooting#screens-slide-to-the-wrong-place-or-vanish).
- Modals and toasts in a portal stay put during a slide. To close them on navigation, the app closes them itself.

## During a slide {#how-a-slide-looks}

A push from A to B. A blue border marks a `position: fixed` layer.

<SlideLayers />

- `position: fixed` elements inside a screen (a floating button, a tab bar) stay in place against their layer, not the viewport.
- With a sidebar or similar beside the stack, the screen moving left passes over it. To keep the sidebar on top, make it `position: fixed`, or `position: relative` with a `z-index`.
- The screen leaving is `inert`: it takes no taps, no focus and no keyboard input.
- The screen arriving takes focus (an `autoFocus`, a `focus()` in an effect) but no taps. Where a focus scrolls it down to a field, the slide ends there.
- Touches and the wheel on the stack scroll nothing. Elements outside the stack (a fixed tab bar, a sidebar) keep working.
- The layers take the first background found from the stack root up (`body`, `html`…).
- The window scrolls behind the layers, so a window `scroll` listener sees those moves. Ignore them while `data-stack-animating` is set. See [Scrolling ahead](/how-it-works/overview#scrolling-ahead) for why.

## Stopping flashes on iOS {#elements-on-their-own-layer-data-stack-animating}

On iOS, an element WebKit draws on its own layer (a composited layer) goes blank for a frame or two when a slide starts ([WebKit bug 310087](https://bugs.webkit.org/show_bug.cgi?id=310087)). The stack sets `data-stack-animating` on the two sliding screens. Under it, stop drawing those elements on their own layer:

```css
[data-stack-animating] .carousel {
  overflow-x: hidden;
  will-change: auto;
}
```

WebKit draws these on their own layer:

- `translate3d()`, `translateZ()`, `rotateX()`, `rotateY()`, `matrix3d()`
- `perspective`, `transform-style: preserve-3d`, `backface-visibility: hidden`, with a 3D transform
- `will-change: transform`, `will-change: opacity`, `will-change: filter`
- A running animation or transition of `transform`, `opacity` or `filter`
- `filter`, `backdrop-filter`
- `overflow: auto` or `overflow: scroll` whose content overflows
- `<video>`, `<canvas>`, `<iframe>` (in some cases)

An element drawn over one of these, or a parent of one with a transform, `opacity` or `filter`, can be drawn on its own layer too. Safari Web Inspector's Layers tab shows each layer and why.

A scroller set to `hidden` keeps its `scrollLeft`: nothing moves.

Any of these set from JavaScript as an inline style cannot be turned off this way. Do not set them inline on elements inside a screen.

## Long lists

A screen with a very long list can be a beat late to start a back. If so, add these two lines to the CSS of the list's rows. The browser then skips drawing rows outside the screen.

```css
.feed-item {
  /* your row's class */
  content-visibility: auto;
  contain-intrinsic-size: auto 120px; /* height of a skipped row: about one row's height */
}
```

## Element ids

Kept screens stay in the DOM, so two screens can hold the same `id` (two item pages, each with `id="price"`). The newest screen is rendered first in the DOM, so `getElementById`, `<label for>` and `#anchor` find the current screen's element.
