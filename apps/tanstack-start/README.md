# tanstack-start (:3104)

A route-stack test app built with TanStack Start (baseline, no route-stack). User features, routes and end results are the same as the other router apps.

## Generation

```sh
npx @tanstack/cli@0.71.1 create tanstack-start --no-examples --no-toolchain --no-git --no-install --no-intent --package-manager pnpm -y
```

Generated options (`.cta.json`): `mode: file-router`, `typescript: true`, `tailwind: true`, `projectPreset: default`, `includeExamples: false`, `routerOnly: false`, `framework: react`, no add-ons.

Versions (as installed): @tanstack/react-start 1.169.1, @tanstack/react-router 1.170.44, @tanstack/react-router-devtools 1.167.2, @tanstack/react-devtools 0.10.13, react·react-dom 19.3.0, vite 8.3.4, typescript 6.0.3, tailwindcss 4.3.3.

### Template router defaults (`src/router.tsx`, left as is)

- `scrollRestoration: true`
- `defaultPreload: 'intent'`
- `defaultPreloadStaleTime: 0`
- `defaultViewTransition`: not set (off)
- Pending defaults (`pendingMs` 1000, `pendingMinMs` 500) are also left as is.

### Changes after generation

- `package.json`: pinned react·react-dom to 19.3.0, port 3104 (`dev`, `start`), added `typecheck: tsc --noEmit`, moved the template's `pnpm.onlyBuiltDependencies` and `pnpm-workspace.yaml` to the root `pnpm-workspace.yaml`.
- Why `typecheck` does not call `tsr generate`: `tsr generate` produces a routeTree without the Start `Register` (ssr·router) declaration. The `src/routeTree.gen.ts` committed is the one produced by `vite build`/`vite dev` (Start plugin).
- `src/styles.css`: kept the template's `@import "tailwindcss";` and replaced the rest with the app CSS (plain CSS).
- Changed the default title. devtools (`TanStackDevtools`) stay in `shellComponent` as in the template (the plugin removes them in the production build).
- Replaced the template demo `index.tsx` content with the app home. Added `public/clip.mp4` (autoplay video).

## Where route-stack wraps

The single `<Outlet />` line inside `RootComponent` in `src/routes/__root.tsx`. The tab bar (`TabBar`), toast (`ToastProvider`) and confirm modal (`ConfirmProvider`, portal) are outside it. The header (back = `router.history.back()`) is inside each screen.

## Routes and implementation

All data comes from server functions (`createServerFn`) in `src/api.ts`, which return fake data from server memory. The login cookie is named `tss_session`.

| Route                             | Implementation                                                                                                                                                          |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`, `/?category=`, `/?rows=1000` | loader (`getFeed`), category chip push, load more and new-post polling (30 seconds) are server fns too                                                                  |
| `/about`                          | Static                                                                                                                                                                  |
| `/search`                         | `?q=` updated with `navigate({ search, replace: true })`, submit pushes to `/search/results`                                                                            |
| `/search/results?q=`              | loader (`search`), `sort=new` replace on mount when `sort` is missing                                                                                                   |
| `/items/$id`                      | Layout route (`items/$id/route.tsx`) loader 300ms, shared with detail and edit through React context, document title from `head()`, `?delay=`·`?fail=1`                 |
| `/items/$id/edit`                 | `useBlocker({ shouldBlockFn, withResolver: true })` + root confirm modal. Save = server fn → `router.invalidate()` → `navigate({ replace: true, ignoreBlocker: true })` |
| `/products?id=`                   | loader 300ms                                                                                                                                                            |
| `/me`                             | `redirect` in `beforeLoad` (before render)                                                                                                                              |
| `/orders?delay=`                  | loader waits for a server fn (default 1200ms), then `throw redirect` when logged out, `pendingComponent`                                                                |
| `/settings`                       | Client guard (`useEffect` + `navigate({ replace: true })`)                                                                                                              |
| `/login?next=`                    | `beforeLoad` redirect when logged in. Button → set cookie → replace to `next`                                                                                           |
| `/lab`                            | sticky, fixed bar inside the screen, carousel, inner scroll, screen-owned portal modal                                                                                  |
| `/slow`                           | loader 3 seconds                                                                                                                                                        |
| `/error`                          | Render error → that route's `errorComponent`                                                                                                                            |
| `/crash`                          | `errorComponent: false` bubbles up to the root route `errorComponent` (the whole app, tab bar included, changes)                                                        |
| `/items/999`                      | server fn calls `notFound()` → `notFoundComponent` of `items/$id`                                                                                                       |
| `/items/1?fail=1`                 | server fn error → `errorComponent` of `items/$id`. In production the server fn error message does not come through as is, so fixed text is shown                        |
| Unknown path                      | Root `notFoundComponent` (the tab bar stays)                                                                                                                            |

## Run

```sh
pnpm --filter tanstack-start build
pnpm --filter tanstack-start start   # vite preview also starts the SSR server (dist/server/server.js), http://localhost:3104
pnpm --filter tanstack-start dev     # dev server, same port
```

## Measurements (Chromium, production build)

- Client navigation to `/orders` while logged out: the URL is pushed to `/orders` right on click (the previous screen stays) → `pendingComponent` commits at about 1000ms → replace to `/login?next=%2Forders` at 1200ms (history length unchanged).
- `/me` (push navigation): `/me` is pushed, then replaced with `/login?next=%2Fme`. History grows by one, and back goes to the screen before the navigation. The tab bar's Me is a `replace` link, so history does not grow.
- The confirm modal for a blocked navigation opens while TanStack waits on `withResolver`. `enableBeforeUnload` is on only when the input has changed.
- After saving an edit, navigating to the same layout match renders with the old data without waiting for the loader again, so `router.invalidate()` is called first.
