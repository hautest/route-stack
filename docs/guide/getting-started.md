# Getting Started

## Install {#install}

::: code-group

```sh [npm]
npm install route-stack
```

```sh [yarn]
yarn add route-stack
```

```sh [pnpm]
pnpm add route-stack
```

```sh [bun]
bun add route-stack
```

:::

Requirements:

- React and React DOM 19.2 or later. **19.3 is recommended.** 19.2 has [two bugs](/reference/troubleshooting#portal-stays) with kept screens.
- One of the supported routers, or any router that writes browser history. See [Routers](./routers).

## Wrap your routes {#wrap-your-routes}

Put one `<Stack>` around what your router renders, at the root. Import it from the entry for your router:

::: code-group

```tsx [React Router] check
// app/root.tsx, or your root route's component
import { Outlet } from "react-router";
import { Stack } from "route-stack/react-router";

export default function Root() {
  return (
    <Stack>
      <Outlet />
    </Stack>
  );
}
```

```tsx [TanStack Router] check
// src/routes/__root.tsx
import { createRootRoute, Outlet } from "@tanstack/react-router";
import { Stack } from "route-stack/tanstack-router";

export const Route = createRootRoute({
  component: () => (
    <Stack>
      <Outlet />
    </Stack>
  ),
});
```

```tsx [Next.js App Router] check
// app/layout.tsx
import { Stack } from "route-stack/next";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html>
      <body>
        <Stack>{children}</Stack>
      </body>
    </html>
  );
}
```

:::

With Next.js, also add one line to `instrumentation-client.ts` at the project root:

```ts check
// instrumentation-client.ts
export { onRouterTransitionStart } from "route-stack/next";
```

::: info Good to know
With Next.js, `layout.tsx` can stay a Server Component. Function props (`animate`, a `swipe` function, `sameScreen`) need a Client Component. See [Routers](./routers#next-js-app-router).
:::

Now every navigation slides, from links, `navigate()` and `router.push()` to the browser's back button. Back returns to the screen as it was.

## Next steps

- [Screens](./screens): what counts as a new screen, and `sameScreen`
- [Routers](./routers): settings per router
- [Scroll & Layers](./scroll-and-layers#outside-the-stack): where to put headers and tab bars
- [Troubleshooting](/reference/troubleshooting#ios-safari-two-swipes): turn the stack's swipe off in iOS Safari
- [In a WebView](./webview): the two settings the app needs
