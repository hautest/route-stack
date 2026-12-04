# tanstack-router

A test app built with TanStack Router (file-based routing, Vite SPA). It is the baseline, built without route-stack. Port 3103.

## Generation

```sh
npx @tanstack/cli@0.71.1 create tanstack-router --router-only --no-examples --no-toolchain --no-git --no-install --no-intent --package-manager pnpm -y
```

- Running `create-tsrouter-app@0.54.44` prints a deprecation warning and points to the command above (`tanstack create --router-only`).
- Generated options (`.cta.json`): `mode: file-router`, `typescript: true`, `tailwind: true`, `projectPreset: default`, `routerOnly: true`, `includeExamples: false`, `chosenAddOns: []`.

## Versions (from the lockfile)

| Package                                                          | Version                                       |
| ---------------------------------------------------------------- | --------------------------------------------- |
| @tanstack/react-router                                           | 1.170.44                                      |
| @tanstack/router-plugin                                          | 1.168.45                                      |
| @tanstack/router-cli                                             | 1.167.41                                      |
| @tanstack/react-devtools / react-router-devtools / devtools-vite | 0.10.13 / 1.167.2 / 0.8.5                     |
| react / react-dom                                                | 19.3.0 (pinned from the template's `^19.2.0`) |
| vite / @vitejs/plugin-react                                      | 8.3.4 / 6.1.2                                 |
| tailwindcss / @tailwindcss/vite                                  | 4.3.3                                         |
| typescript                                                       | 6.0.3                                         |

## Template defaults (checked against the spec)

`createRouter` in `src/main.tsx` is left as is.

- `scrollRestoration: true` (off by default in the router, the template turns it on). At runtime `history.scrollRestoration` is `manual`.
- `defaultPreload: 'intent'` (runs the loader early on link hover/touch).
- `defaultViewTransition`: not set (off). Nothing to change.
- `defaultPendingMs`/`defaultPendingMinMs`: not set → router defaults 1000 / 500.
- The template also generates an unused `src/router.tsx` (`getRouter()`, `defaultPreloadStaleTime: 0`). The entry is `main.tsx`, nothing imports `router.tsx`, and both declare `Register` and conflict, so `router.tsx` was deleted. So `defaultPreloadStaleTime: 0` does not apply (router default).
- The template's TanStack Devtools stay in `__root.tsx`. In the production build `@tanstack/devtools-vite` removes them, so they are not on screen.

## Changes after generation

- Removed the demo content of `src/routes/index.tsx` and `src/router.tsx`, added the app routes.
- `src/styles.css`: added the app CSS (plain CSS) after the template's `@import "tailwindcss"`.
- `index.html`: removed `<title>` (the document title is managed by the root route `head()` and `<HeadContent />`).
- `package.json`: pinned react, port 3103 (`dev`/`start`), added `start` (= `vite preview --port 3103 --strictPort`) and `typecheck` (`tsr generate && tsc --noEmit`), moved the template's `pnpm.onlyBuiltDependencies` to `allowBuilds` in the root `pnpm-workspace.yaml`. Removed the template's `pnpm-workspace.yaml` (this is a package inside the workspace).
- `src/routeTree.gen.ts` is committed (excluded from lint/format).

## `<Stack>` location

`<Outlet />` in `src/routes/__root.tsx`. The toast, confirm modal (portal), bottom tab bar and Devtools are siblings outside it. The header with the back button is inside each screen.

## Routes and implementation

| Route                             | File                         | Implementation                                                                                                                                                                                                           |
| --------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`, `/?category=`, `/?rows=1000` | `routes/index.tsx`           | `validateSearch` + `loaderDeps` + loader (memory). Feed of 300, one video (`/clip.mp4`), load more, likes, category chips (push), 30-second new-post polling                                                             |
| `/about`                          | `routes/about.tsx`           | Static                                                                                                                                                                                                                   |
| `/search`                         | `routes/search/index.tsx`    | `autoFocus`, `navigate({ search, replace: true })` while typing, submit pushes to `/search/results`                                                                                                                      |
| `/search/results?q=`              | `routes/search/results.tsx`  | loader, replaces with `&sort=new` on mount when `sort` is missing, another query pushes, preview expands                                                                                                                 |
| `/items/$id`                      | `routes/items/$id/route.tsx` | Layout route shared by detail and edit. loader 300ms (`?delay=`, `?fail=1`), document title from `head()`, passed to children through React context, `notFound()` → `notFoundComponent`, loader error → `errorComponent` |
| `/items/$id` (index)              | `routes/items/$id/index.tsx` | `?tab=info` push, button that scrolls to comments (`scrollIntoView()`), related posts, expand comments, view count logged on mount                                                                                       |
| `/items/$id/edit`                 | `routes/items/$id/edit.tsx`  | `useBlocker({ shouldBlockFn, withResolver: true })` + root confirm modal, save → `navigate({ replace: true, ignoreBlocker: true })`                                                                                      |
| `/products?id=`                   | `routes/products.tsx`        | Detail split by query, 300ms, other products push                                                                                                                                                                        |
| `/me`                             | `routes/me.tsx`              | `redirect` in `beforeLoad` (before render), log out                                                                                                                                                                      |
| `/orders?delay=`                  | `routes/orders.tsx`          | loader waits (default 1200ms), then `throw redirect` when logged out, `pendingComponent`                                                                                                                                 |
| `/settings`                       | `routes/settings.tsx`        | Client guard (`useEffect` + `navigate({ replace: true })`)                                                                                                                                                               |
| `/login?next=`                    | `routes/login.tsx`           | `beforeLoad` redirect when logged in, button → cookie (`tsr_session`) → replace to `next`                                                                                                                                |
| `/lab`                            | `routes/lab.tsx`             | sticky, fixed bottom bar inside the screen, carousel at the left edge, inner scroll, screen-owned portal modal                                                                                                           |
| `/slow`                           | `routes/slow.tsx`            | loader 3 seconds (no pendingComponent)                                                                                                                                                                                   |
| `/error`                          | `routes/error.tsx`           | Render error → that route's `errorComponent`                                                                                                                                                                             |
| `/crash`                          | `routes/crash.tsx`           | `errorComponent: false` sets no boundary, so it reaches the root route `errorComponent` (the whole app, tab bar included, is replaced)                                                                                   |
| Unknown path                      | `routes/__root.tsx`          | Root `notFoundComponent` (the tab bar stays)                                                                                                                                                                             |

## Run

```sh
pnpm --filter tanstack-router build && pnpm --filter tanstack-router start   # http://localhost:3103
pnpm --filter tanstack-router dev                                            # dev server, same port
```

## Observations (Chromium, production build)

- Redirect after `/orders` loads: following the link while logged out, `pendingComponent` commits at about 1000ms (the URL is already `/orders`) and it changes to `/login?next=/orders` at about 1216ms. When a redirect arrives, it does not wait for `pendingMinMs` (500). Logged in: pending at 1005ms → content at 1522ms (kept for at least 500ms).
- history: `/orders` (push link) → `history.length` +1 after the redirect (push, then replace). The `/settings` client guard is also +1. `/me` → `/login` from the tab bar (replace) is +0.
- The root `errorComponent` (`/crash`) replaces the whole root component, so the tab bar disappears. The root `notFoundComponent` renders in place of the root `<Outlet />`, so the tab bar stays.
