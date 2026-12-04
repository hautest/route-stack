# react-router-spa

React Router **data mode** SPA (`createBrowserRouter` + `RouterProvider`). A route-stack test app (port 3101). It is the baseline, built without route-stack.

## Generation

React Router has no template for data mode, so `react-router` was added to the Vite React template, following the official docs ("Data Mode → Installation").

```sh
npx create-vite@9.2.1 react-router-spa --template react-ts --no-interactive
pnpm add react-router@^8.4.0
```

- Options: the `react-ts` template (React + TypeScript + Oxlint config)
- Versions: react-router 8.4.0, react·react-dom 19.3.0, vite 8.3.4, @vitejs/plugin-react 6.1.2, typescript 6.0.3

Changes after generation

- Pinned `react`·`react-dom` to 19.3.0, added `dev`·`start` scripts with the port and a `typecheck` script
- Removed the template demo (`App.tsx`, `App.css`, `src/assets`, `public/icons.svg`)
- Removed `.oxlintrc.json` and the `lint` script (the repo root oxlint config is used)

## Router setup

- `<ScrollRestoration />` inside the root route element, as the docs recommend
- No preload, no `<Link viewTransition>`

## Where route-stack goes

Replace the single `<Outlet />` line in `src/routes/root.tsx` with `<Stack><Outlet /></Stack>`. The tab bar, toast and confirm modal (portal) are outside `<Outlet />`; the header (back) is inside each screen.

## Routes and implementation

| Route                                                             | Implementation                                                                                                                                                                                               |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`, `/?category=`, `/?rows=1000`                                 | loader (memory), category chip `<Link>` push, load more and likes in component state, 30-second polling (`setInterval`)                                                                                      |
| `/about`                                                          | Static                                                                                                                                                                                                       |
| `/search`                                                         | `autoFocus` input, `setSearchParams(..., { replace: true })` while typing, GET `<Form action="/search/results">` (push)                                                                                      |
| `/search/results?q=`                                              | loader, effect replaces with `&sort=new` when `sort` is missing                                                                                                                                              |
| `/items/:id`                                                      | Layout route loader (300ms, `?delay=`·`?fail=1`), passed to detail and edit through React context, `<title>`, `?tab=` push, button that scrolls to comments (`scrollIntoView()`), view count logged on mount |
| `/items/:id/edit`                                                 | `action` → `replace()` to detail, `useBlocker` + root confirm modal                                                                                                                                          |
| `/products?id=`                                                   | loader 300ms                                                                                                                                                                                                 |
| `/me`                                                             | loader `redirect` (before render)                                                                                                                                                                            |
| `/orders?delay=`                                                  | loader returns an object holding a Promise + `<Await>`, `<Navigate replace>` when logged out (default 1200ms)                                                                                                |
| `/settings`                                                       | Client guard (`navigate(..., { replace: true })` in an effect)                                                                                                                                               |
| `/login?next=`                                                    | loader `redirect(next)` when logged in; login sets a cookie (`rrspa_session`) in `action`, then `replace(next)`                                                                                              |
| `/lab`                                                            | sticky, fixed bar inside the screen, carousel, inner scroll, screen-owned portal modal                                                                                                                       |
| `/slow`                                                           | `await` loader that takes 3 seconds (stays on the previous screen)                                                                                                                                           |
| `/error`, `/items/999`, `/items/1?fail=1`, `/crash`, unknown path | route `ErrorBoundary`, 404, loader failure, root `ErrorBoundary`, `*` route                                                                                                                                  |

## Run

```sh
pnpm --filter react-router-spa build
pnpm --filter react-router-spa start   # http://localhost:3101 (vite preview)
pnpm --filter react-router-spa dev     # dev server, same port
```

Smoke test: start the server, then run `node apps/e2e/smoke.mjs react-router-spa`.
