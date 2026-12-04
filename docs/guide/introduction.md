# Introduction

route-stack brings native app navigation to the web, built first for web apps shown in an app's WebView.

<PhoneDemo />

## Why not View Transitions {#the-problem}

A router renders one page at a time, so going back unmounts the detail page and renders the list again. Data is refetched, scroll is restored late, and inputs are lost. The View Transition API animates between pictures of the two pages, and in a stack-style app that falls short:

- The old page must be captured before the DOM changes, and each router changes it at a different moment.
- Rendering is paused until the transition is set up, so a slow new page freezes the screen.
- During a swipe, the page behind is a picture: data loading in it does not show.
- Only one View Transition runs per document, and React starts its own View Transitions too.

## How route-stack works {#the-approach}

route-stack keeps real screens, not pictures of them.

- Each screen you leave stays in the DOM, hidden by React's `<Activity>`. Its state, inputs and scroll are kept, and its effects pause until it shows again.
- A push slides the new screen in, and back slides it away to reveal the previous screen. On iOS a finger can drag that back from the left edge, or from anywhere with `swipe="full"`.
- A push, a back and a swipe all lift the two screens into fixed layers. The Web Animations API animates them with `transform` and `opacity` only, run by the compositor.
- The browser's history decides which screen an entry shows, and whether a move is a push, a back or a replace. The router does not, so every router behaves the same.
- You keep your routes, loaders and links. An adapter tells the stack only the path it rendered.

## When to use it {#when-to-use-it}

- A web app shown in an iOS or Android WebView that should feel like the native app around it.
- Mobile-first web apps where back should be instant and keep the page as it was.

When not to:

- A desktop site, or one where the browser's own swipe back is the gesture users expect. See [Limitations](/reference/limitations).
- Element-level shared transitions (a photo growing into the next page). route-stack slides whole screens.

Next: [Getting Started](./getting-started).
