# Limitations

## Requirements {#requirements}

- React 19.2 or later. **19.3 is recommended.** 19.2 has two bugs with kept screens, [a portal that stays](/reference/troubleshooting#portal-stays) and [a title that stays](/reference/troubleshooting#title-stays).
- Before 19.2 there is no stable `<Activity>`, which the stack keeps screens with. The stack does not run there.
- Router versions older than the ones in the [Routers](/guide/routers) table are not supported. The adapters are built and checked against those versions. The TanStack Router adapter reads the `__TSR_key` it writes to history, and Next 15 ships a React without `Activity`.
- Hash routers (`createHashRouter`, hash history) and memory routers do not work. A hash router puts the path after `#`, which the stack treats as the same screen. A memory router never touches `window.history`.

## Layout {#layout}

- With `transform` or a similar property on an ancestor of `<Stack>`, screens slide to the wrong place or vanish. See [Troubleshooting](/reference/troubleshooting#screens-slide-to-the-wrong-place-or-vanish).
- One `<Stack>` per document. Nested stacks are not supported.

## Routers {#routers}

- One linear browser history. Per-tab stacks and stacks inside modals are not supported.
- `#` anchor navigation is **not supported**. After `<a href="#comments">`, `location.hash` or `location.replace("#comments")`, what a back or a swipe shows is not guaranteed, because the stack cannot tell such entries from others at the same URL. The swipe may stay off, and visiting the same anchor again may bring back an older screen. Scroll with `element.scrollIntoView()` instead, which adds no entry.
  - In development, a console warning says so once.
  - Links your router handles with `pushState` are not affected.
- Router View Transitions must be off. See [Routers](/guide/routers).
- Next.js intercepting and parallel routes (`@modal`) are **not supported**. Opening a photo from a feed as a modal changes the pathname, so the stack pushes the whole layout, feed and modal, as a new screen. The adapter would need to tell a modal slot from a page, which Next does not expose. Open such modals with component state, or with a navigation that stays on the screen, such as a `?photo=` replace. See [Deciding what is a new screen](/guide/screens#what-is-a-new-screen).
- Routers with a stack of their own (Ionic `IonRouterOutlet`, React Navigation on the web) conflict with the stack. So do page transitions that hold the old page (Framer Motion `AnimatePresence`). They do the same job.

## Transitions {#transitions}

- Whole screens only. Shared-element transitions (an image growing into the next page) are not supported.
- On iOS a finger drag follows at 60Hz. See [In a WebView](/guide/webview#_120hz).
- On iOS, a swipe can drop a frame as it passes the middle. [Why](/how-it-works/overview#scrolling-ahead)

## Browsers {#browsers}

- iOS Safari, the browser and not a WebView, runs its own edge swipe alongside the stack's. See [Troubleshooting](./troubleshooting#ios-safari-two-swipes).
- On iOS 26 Safari, the area behind Safari's bars shows the page background while a slide lasts, and the screen's content once it ends. Safari draws the page behind its translucent bars, but not `position: fixed` elements, which the sliding screens are. A WebView has no such bars and is not affected.
- On iOS 16.1 to 26, a screen can arrive scrolled a little down instead of at its top. WebKit drops a scroll to the top while the page is scrolled less than the height of what covers the top of the WebView, such as the status bar in Safari. See [Troubleshooting](./troubleshooting#arrives-scrolled).
- Kept screens live in memory, so a reload starts fresh.
- The first screen after a reload or deep link has no screen behind it, so it has no swipe. The back button works.
- Left-to-right only. The swipe starts from the left edge and goes right, also in right-to-left documents.
- Touch only. A mouse or trackpad drag does not start a swipe.
