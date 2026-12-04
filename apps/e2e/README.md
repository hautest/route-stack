# e2e

Test app harness. Not app code.

`smoke.mjs`: baseline smoke test (Playwright Chromium, 390×844). Start each app's production server first.

```sh
pnpm --filter react-router-spa build && pnpm --filter react-router-spa start &
node apps/e2e/smoke.mjs react-router-spa   # omit the app name to run all 6
```

What it checks: per-route load and console errors, the boundary screen of error routes, push → back, `?q=` replace and focus on `/search` input, `/search/results`·`/products?id=` push, three kinds of redirect (logged out and logged in), login replace, edit save replace, edit screen blocker modal (react-router·tanstack).

`stack.spec.ts`: route-stack Playwright e2e (project = app, Chromium 390×844 touch + react-router-spa WebKit). `webServer` builds and starts each app (reused if already running).

```sh
pnpm --filter e2e test                       # all
pnpm --filter e2e test --project=tanstack-router
```
