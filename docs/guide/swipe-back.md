# Swipe Back

Swipe back lets a finger drag the screen away to go back. **Defaults to `"edge"` on iOS and `false` on Android.**

While you drag, the screen follows your finger with the previous screen behind it. On release it either goes back or settles back into place.

<PhoneDemo />

Change `swipe` in the demo's selects to try each value.

## Choosing where a swipe starts {#the-swipe-prop}

Set where a swipe can start with the `swipe` prop. The swipe runs in JavaScript inside the browser, so a value you set applies the same on every platform, Android included:

```tsx
<Stack>                 // omitted: "edge" on iOS and others, false on Android
<Stack swipe="edge">
<Stack swipe="full">
<Stack swipe={false}>
```

- `"edge"`: a swipe starts at the left edge of the shown screen.
- `"full"`: a swipe starts anywhere on the shown screen. On an element that handles the drag itself, such as a `<textarea>` or a horizontal scroller, a swipe does not start. See [Swipe exceptions](#what-the-page-keeps).
- `false`: no swipe. Touches go to the page.

## Setting the swipe per screen {#per-screen}

Pass a function to `swipe` to set it per screen. `from` is the path of the screen shown, and `to` is the path of the screen to go back to.

```tsx
<Stack
  swipe={(from, to) => {
    if (from.startsWith("/checkout")) return false; // off during checkout
    if (from.startsWith("/map")) return "edge"; // don't fight dragging the map
    return "full";
  }}
>
```

- The stack calls the function when `<Stack>` renders and when a swipe starts. If the function reads outside state, keep these call times in mind.
- To keep people from leaving mid-input, use a [router blocker](#routers-that-hold-a-back) instead of `swipe`. `swipe` only turns off the swipe; it does not stop the back button.
- With Next.js, pass the function from a Client Component. See [Routers](./routers#next-js-app-router).

## Swipe exceptions {#what-the-page-keeps}

In the table, ✗ means a swipe back does not start and the drag goes to the element, and ✓ means a swipe back starts. Touching inside an element counts too.

| Under the finger                                                                  | `"edge"` | `"full"` |
| --------------------------------------------------------------------------------- | :------: | :------: |
| `<input type="range">`, `<video>`, `<audio>`, `role="slider"`, `role="scrollbar"` |    ✗     |    ✗     |
| An element with `data-stack-no-swipe`                                             |    ✗     |    ✗     |
| A text `<input>`, `<textarea>`, `<select>`, `contenteditable`                     |    ✓     |    ✗     |
| An element whose `touch-action` has no `pan-x`, such as `pan-y` or `none`         |    ✓     |    ✗     |
| A horizontal scroller that can still scroll left                                  |    ✓     |    ✗     |
| Anything else                                                                     |    ✓     |    ✓     |

- A swipe starts only on elements inside `<Stack>`. It does not start on elements rendered outside it, such as a modal or a sheet portaled to `<body>`.
- `touch-action` and `data-stack-no-swipe` on an ancestor of `<Stack>` are ignored.

### Declaring a JS gesture {#js-gestures}

A carousel or a drawer that moves an element with JS (`transform`) gives the stack nothing to see. Without a declaration, it and the swipe move together. Declare it, either way:

```css
.carousel {
  touch-action: pan-y; /* the browser scrolls vertically; this element handles horizontal drags */
}
```

```html
<div data-stack-no-swipe>…</div>
```

Most carousel libraries (Swiper, Embla) set `touch-action` already. `data-stack-no-swipe` also turns the edge swipe off over the element.

## Enabling the swipe on Android {#android}

Android has a system back gesture, so the swipe is off by default. To turn it on, set `swipe`.

- On devices with button navigation, both `"edge"` and `"full"` work.
- On devices with gesture navigation, the system takes edge touches. So only a drag from the middle with `"full"` becomes a swipe. A drag from the edge runs the system back, and the back transition still plays.

## Holding a swipe with a router blocker {#routers-that-hold-a-back}

If the router refuses the back, the screen slides back to rest. A blocker asking "Leave this page?" is one example. Choosing to leave then is a back of its own, with its own transition. React Router and TanStack Router blockers are covered.

## Back gestures the browser draws {#browser-drawn-back}

Safari's edge swipe on iOS, Chrome's back gesture on Android and Safari's trackpad swipe on a Mac show their own back animation. The stack then does not slide a second time; it only changes the screens.

In Safari before 18, the stack still slides after Safari's swipe.

## See also {#see-also}

- [Troubleshooting](/reference/troubleshooting#ios-safari-two-swipes): Safari's own edge swipe in iOS Safari, the browser
- [In a WebView](./webview): the app settings for the swipe
- [How a swipe is decided](/how-it-works/overview#a-swipe-back): the distances, speeds and listener cost
