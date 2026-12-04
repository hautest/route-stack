# plain

A React app that uses only the History API, with no router library. A route-stack test app (port 3105). It is the baseline, built without route-stack.

## Generation

```sh
npx create-vite@9.2.1 plain --template react-ts --no-interactive
```

- Versions: react·react-dom 19.3.0, vite 8.3.4, @vitejs/plugin-react 6.1.2, typescript 6.0.3

Changes after generation

- Pinned `react`·`react-dom` to 19.3.0, added `dev`·`start` scripts with the port and a `typecheck` script
- Removed the template demo, `.oxlintrc.json` and the `lint` script (the repo root oxlint config is used)

## Routing

`src/router.tsx` subscribes to `popstate` with `useSyncExternalStore` and navigates with `pushState`/`replaceState`. After a push it scrolls to the top; back scrolling is left to the browser default (`history.scrollRestoration = "auto"`). `#` links use the browser default behavior.

There are no router features (loader, redirect, blocker), so only routes for query, back, swipe and scroll scenarios exist: `/` (`?category=`·`?rows=`), `/about`, `/search` (`?q=` replace), `/search/results?q=` (push, `sort` normalization replace), `/items/:id` (`?tab=`), `/products?id=`, `/lab`, `/me` (no login).

## Where route-stack goes

Replace `{page(url)}` in `src/App.tsx` with `<Stack path={url.pathname + url.search}>{page(url)}</Stack>`. The tab bar is outside it.

## Run

```sh
pnpm --filter plain build
pnpm --filter plain start   # http://localhost:3105 (vite preview)
```

Smoke test: start the server, then run `node apps/e2e/smoke.mjs plain`.
