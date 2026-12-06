# Overview

## The pieces

```text
 router ──path, view()──▶ adapter ──▶ <Stack>  (React binding)
                                         │ resolve · commit
                                         ▼
 history ──push/replace/traverse──▶   Core   ◀──drag/release── swipe
                                         │
                                         ▼
                              slide: layers · aim · motion
```

| Piece         | Job                                                                                                                                          |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **history**   | Keeps a key and an index for each history entry in `history.state`. Tells which screen each history entry shows, and the kind of every move. |
| **Core**      | A state machine: the screens, the one shown, and the slide between two of them. No React, no router.                                         |
| **`<Stack>`** | The React binding. Renders every kept screen inside `<Activity>`, and hands each render and commit to the core.                              |
| **adapter**   | Reads the router: the path it rendered, and whether that render is for the current entry (`view()`).                                         |
| **slide**     | Lifts two screens into layers, scrolls the window behind them, plays keyframes.                                                              |
| **swipe**     | Turns a touch at the left edge (or anywhere, with `swipe="full"`) into progress and a release, unless the page takes the drag.               |

## The DOM

```html
<div data-stack-root style="isolation: isolate">
  <div data-stack-screen="3">
    <!-- current: newest first -->
    <div data-stack-content>…</div>
    <!-- shown -->
  </div>
  <div data-stack-screen="1">
    <!-- kept -->
    <div data-stack-content style="display: none">…</div>
  </div>
</div>
```

- Each screen is a host `div` (the layer a slide moves) around a content `div` (what React's `<Activity>` hides).
- Hidden screens keep their DOM and React state. Their effects stop while hidden and run again when shown.
- Hidden screens do not re-render: the stack keeps them suspended, so an update in the app does not reach them.

## One navigation

A push from a list to a detail page:

```text
 1  router navigates           history: push, entry 2 → new screen
 2  React renders <Stack>      resolve: this path → new screen (pending)
 3  layout effect (pre-paint)  commit: screen 2 shown, direction push
 4  slide starts               both screens lifted, window scrolled to 0 behind them
 5  slide ends                 settle: layers dropped, list hidden, unreachable screens pruned
```

Steps 2 to 4 happen before the browser paints, so the first frame already shows both screens in place.

| Case                      | Difference                                                                                                                                                                                           |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Back                      | History says traverse; the screen it lands on is kept, so step 2 reuses it. The direction compares where each screen's last entry sits in history: earlier is back, and the keyframes play reversed. |
| `animate` returns `false` | Step 4 is skipped: settle at once.                                                                                                                                                                   |
| Swipe back                | Step 4 comes first, driven by the finger. On release the stack calls `history.back()`, and steps 1–3 follow under the running slide.                                                                 |
| Navigation during a slide | The running slide ends where React already is, and the new one starts.                                                                                                                               |
| Redirect during a slide   | The screen sliding in is replaced; the slide goes on to the new one.                                                                                                                                 |

## Scrolling ahead

A layer shows its content at its saved scroll by offsetting it, while the real window scroll sits behind the layers. Before a slide ends, the window is moved to where the arriving screen will sit. Then dropping the layers changes nothing on screen.

Dropping the layers and jumping the scroll in the same frame made iOS WebKit paint a blank frame. Scrolling ahead avoids that. A window scrolled less than one viewport first jumps one viewport down, then goes to the top four frames later. Not sooner: iOS WebKit applies its answer to the first scroll two frames after it, and would overwrite a scroll made in that frame. iOS Safari drops a scroll to the top while the window sits under its top bar, and draws the screen shifted.

The window moves at these times:

- Push and button back: the window moves when the slide starts.
- Swipe: the window follows the nearer screen, so whichever way the release goes, it is already there. Past 55% that is the arriving screen, under 45% the leaving one. On iOS, each of these moves can drop a frame.

What this means outside the layers:

- A header in the normal flow above the stack is out of view for a few frames when a slide goes to a screen at the top from less than a viewport down.
- A `scroll` listener on the window sees these moves.

## A swipe back {#a-swipe-back}

A touch becomes a swipe in this order:

1. **Start area.** With `swipe="edge"`, the touch starts on the shown screen within 20px of its left edge. With `swipe="full"`, anywhere on the shown screen.
2. **Start.** The finger has moved 10px, and more to the right than up or down. The page can still keep the drag: see [Swipe exceptions](/guide/swipe-back#what-the-page-keeps).
3. **Release.** The swipe goes back when the finger covered 40% of the distance from where the touch started to the stack's right edge, or moved right faster than 1px/ms over the last 100ms. A flick back toward the left faster than 1px/ms stays, even past 40%.
4. **Stay.** Otherwise the screen settles back into place. It also settles back when the system takes the touch (`touchcancel`) or a second finger lands.
5. **After release.** On the next frame the stack calls `history.back()`. The router handles it as any back, while the rest of the slide plays with the transition's duration and easing.

### Cost {#swipe-cost}

To take a drag before the browser scrolls, the stack adds a `touchmove` listener that is not passive. The browser then waits for the page before it starts a scroll. The listener is added only while a swipe can start:

- there is a screen to go back to;
- no slide is running;
- `swipe` and `animate` allow the back.

This holds even when only the edge swipe is on. The first screen has no listener.

Measured once each on an iPhone 15 Pro (WKWebView) and a Galaxy S24 (Android WebView):

- Page idle: scrolls started as fast as without the listener.
- Main thread kept busy on purpose (40ms of every 80ms): scrolls started about 10ms later on the Galaxy. The iPhone measurement could not tell a difference.

## Frames

- A played slide (push, back, the rest of a swipe) is a Web Animation the compositor runs.
- A finger drag seeks the animation from JavaScript each frame.

For the frame rates in an iOS WebView, see [In a WebView](/guide/webview#_120hz).
