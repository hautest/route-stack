# react-router-ssr

React Router framework mode (SSR) test app. Port 3102. It is the baseline, built without route-stack.

## Generation

```sh
npx create-react-router@8.4.0 react-router-ssr --yes --no-install --no-git-init --no-agent-skills --package-manager pnpm
```

Generated options (default template `remix-run/react-router-templates/default`):

- `react-router.config.ts`: `ssr: true`
- `<ScrollRestoration />`, `<Scripts />` and Google Fonts (Inter) `links` in the `Layout` of `app/root.tsx`
- Tailwind CSS 4 (`@tailwindcss/vite`), `Dockerfile`·`.dockerignore` (left as is)

Changes after generation:

- Pinned `react`·`react-dom` to `19.3.0` (the template has `^19.2.8`)
- Script ports: `dev` uses `--port 3102`, `start` uses `PORT=3102 react-router-serve ./build/server/index.js`
- Removed the template welcome page, added the app CSS after the Tailwind import in `app/app.css`

## Versions

| Package                                    | Version |
| ------------------------------------------ | ------- |
| react-router, @react-router/dev·node·serve | 8.4.0   |
| react, react-dom                           | 19.3.0  |
| vite                                       | 8.3.4   |
| typescript                                 | 5.9.3   |
| tailwindcss                                | 4.3.3   |

## `<Stack>` location

Wrap `<Outlet />` in `App()` of `app/root.tsx`. The tab bar, toast and confirm modal (portal) are outside `<Outlet />`; the header (back) is inside each page.

## Route → React Router feature

| Route                           | Implementation                                                                                                                                                                                                                                      |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                             | loader (server memory) feed of 300 (`?rows=`), category `Link` push, load more fetches resource route `/api/feed`, new-post polling with `useFetcher` on `/api/new-posts` (30 seconds)                                                              |
| `/about`                        | Static                                                                                                                                                                                                                                              |
| `/search`                       | `?q=` with `useSearchParams` replace, GET `<Form action="/search/results">` (push)                                                                                                                                                                  |
| `/search/results`               | loader, `setSearchParams(..., { replace: true })` on mount when `sort` is missing                                                                                                                                                                   |
| `/items/:id`                    | Layout route loader (300ms, `?delay=`, `?fail=1`) + index (detail)·`edit`, shared through context. Document title from `meta`. View count is a POST to resource route `/api/views/:id` (plain fetch, because a fetcher POST revalidates the loader) |
| `/items/:id/edit`               | `action` → `replace()` to detail, `useBlocker` + root confirm modal                                                                                                                                                                                 |
| `/products?id=`                 | loader 300ms                                                                                                                                                                                                                                        |
| `/me`                           | loader `redirect` (before render)                                                                                                                                                                                                                   |
| `/orders?delay=`                | loader returns an object holding a Promise → `<Suspense><Await>`, `<Navigate replace>` when logged out (after loading)                                                                                                                              |
| `/settings`                     | Client guard: reads `document.cookie` and calls `navigate(..., { replace: true })` in an effect                                                                                                                                                     |
| `/login`                        | loader `redirect(next)` when logged in; the button's `action` does `Set-Cookie` + `replace(next)`                                                                                                                                                   |
| `/lab`                          | sticky, fixed, carousel, inner scroll, screen portal modal                                                                                                                                                                                          |
| `/slow`                         | `await` loader, 3 seconds (stays on the previous screen)                                                                                                                                                                                            |
| `/error`                        | Render error → route `ErrorBoundary`                                                                                                                                                                                                                |
| `/crash`                        | No boundary → root `ErrorBoundary` (replaces the whole app, tab bar included)                                                                                                                                                                       |
| `/items/999`, `/items/1?fail=1` | loader throws `data(message, { status })` → item `ErrorBoundary`                                                                                                                                                                                    |
| Anything else                   | `*` route (404 status)                                                                                                                                                                                                                              |

Cookie: `rrssr_session` (not HttpOnly: the `/settings` client guard reads it).

## Run

```sh
pnpm --filter react-router-ssr build && pnpm --filter react-router-ssr start   # http://localhost:3102
pnpm --filter react-router-ssr dev
```

## Observations

- In production, the message of an `Error` thrown on the server is hidden. So loader errors are thrown as `data()` responses, and the `/error` boundary uses fixed text.
- Saving an edit and logging in go back with `replace()` (X-Remix-Replace); smoke confirmed that `history.length` does not grow.
- The template's root `ErrorBoundary` renders inside `Layout` in place of `App`, so `/crash` removes the tab bar too.
