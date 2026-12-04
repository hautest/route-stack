# 라우터 {#routers}

어댑터를 붙이면 라우트, loader, 링크는 그대로 씁니다. 쓰는 라우터에 맞는 `Stack`을 import합니다.

| 라우터                                     | import                        | 버전   |
| ------------------------------------------ | ----------------------------- | ------ |
| React Router                               | `route-stack/react-router`    | 6.30+  |
| TanStack Router / TanStack Start           | `route-stack/tanstack-router` | 1.122+ |
| Next.js App Router                         | `route-stack/next`            | 16+    |
| 그 밖에 브라우저 history에 기록하는 라우터 | `route-stack`                 | —      |

## React Router {#react-router}

```tsx
import { Outlet } from "react-router";
import { Stack } from "route-stack/react-router";

<Stack>
  <Outlet />
</Stack>;
```

- data 모드(`createBrowserRouter`)와 framework 모드에서, SPA와 SSR 모두 동작합니다. v6에서는 data 모드만 해당합니다. framework 모드는 v7부터 있습니다.
- 링크와 `navigate()`에서 `viewTransition`을 꺼야 합니다. 켜 두면 View Transition이 슬라이드 중인 레이어를 찍어 버립니다.
- `<ScrollRestoration>`은 그대로 둬도 됩니다. 그다음에 스택이 window 스크롤을 직접 복원합니다.

### 더 빠른 내비게이션 {#faster-navigation}

loader가 있는 페이지로 이동하면 React Router는 그 페이지의 데이터가 모두 도착한 뒤에야 페이지를 그립니다. push든 뒤로 가기든 같습니다. 스택은 새 페이지가 그려지면 슬라이드합니다. 그래서 데이터를 받는 시간만큼 모든 이동이 기다립니다.

더 빠른 내비게이션을 원하면 데이터 캐싱이나 스트리밍을 더하면 됩니다.

- 데이터 캐싱: 받은 데이터를 보관했다가 다시 쓰면, 뒤로 가기나 이미 가 본 페이지로는 기다리지 않고 바로 이동합니다. `clientLoader`에서 TanStack Query의 `ensureQueryData`를 쓰는 방법이 한 예입니다.
- 스트리밍: 느린 데이터를 `await`하지 않고 promise로 넘기면, Screen이 먼저 슬라이드하고 그 데이터는 나중에 `<Suspense>` fallback 자리를 채웁니다. SSR에서는 서버도 페이지를 먼저 보내고 나머지 데이터를 이어서 스트리밍합니다.

## TanStack Router {#tanstack-router}

```tsx
import { Outlet } from "@tanstack/react-router";
import { Stack } from "route-stack/tanstack-router";

<Stack>
  <Outlet />
</Stack>;
```

- TanStack Router와 TanStack Start에서 동작합니다.
- 떠나기 전에 묻는 blocker(`useBlocker`)는 스와이프 백을 붙잡습니다. Screen은 제자리로 슬라이드해 돌아가고, 사용자가 확인한 뒤 떠나는 것은 별도의 뒤로 가기입니다.
- `defaultViewTransition`을 꺼야 합니다.
- 클라이언트에서만 렌더하는 앱은 `scrollRestoration: true`를 그대로 둬도 됩니다. SSR(TanStack Start)에서는 `scrollRestoration: () => false`로 설정해야 합니다. 그냥 `false`로 두면 hydration 뒤에 맨 위로 스크롤되고, 새로고침할 때 스크롤 위치도 잃습니다.

### 더 빠른 내비게이션 {#tanstack-faster-navigation}

TanStack Router도 loader가 끝난 뒤에야 페이지를 그립니다. 그래서 아직 가 보지 않은 페이지로 이동하면 loader가 데이터를 받는 동안 스택이 기다립니다. 다만 TanStack Router는 loader 데이터를 기본으로 캐시합니다. 뒤로 가기나 이미 가 본 페이지로는 캐시된 데이터로 바로 슬라이드합니다. 새 데이터는 뒤에서 받아 같은 Screen 안에서 바꿉니다.

처음 가는 페이지도 바로 반응하게 하려면 다음을 권합니다.

- 스트리밍: 느린 데이터를 `await`하지 않고 promise로 넘기고, `<Await>`로 읽습니다. Screen이 먼저 슬라이드하고 데이터는 나중에 채워집니다.
- `pendingMs: 0`: loader가 끝나기 전에 `pendingComponent`가 새 Screen으로 바로 슬라이드해 들어옵니다. 기본값은 1초이고, 그때까지는 아무 반응이 없습니다.

`defaultPreload: "intent"`는 포인터가 링크 위에 올라가면 데이터를 미리 받습니다. 데스크톱에서는 효과가 큽니다. 터치에서는 손가락이 닿은 순간부터 클릭까지의 짧은 시간만 법니다.

## Next.js App Router {#next-js-app-router}

```tsx
// app/layout.tsx
import { Stack } from "route-stack/next";

<body>
  <Stack>{children}</Stack>
</body>;
```

```ts
// instrumentation-client.ts, 프로젝트 루트(또는 src/)
export { onRouterTransitionStart } from "route-stack/next";
```

`instrumentation-client.ts`가 없으면 쿼리만 바뀌는 이동은 [`sameScreen`](./screens#same-screen)과 상관없이 같은 Screen에 머뭅니다. 개발 모드에서는 어댑터가 콘솔에 경고를 한 번 출력합니다.

::: info 참고
Next는 이동을 history에 기록하기 전에 렌더합니다. 그래서 스택은 이 훅으로 이동이 push인지 replace인지 알아냅니다.
:::

- 어댑터는 브라우저에서만 URL을 읽습니다. 그래서 `cacheComponents`를 켜도 루트 레이아웃의 `<Stack>`이 정적 렌더링을 막지 않습니다.
- `animate`, 함수형 `swipe`, `sameScreen`은 함수라서 Server Component에서 넘길 수 없습니다. 스택을 Client Component로 감싸야 합니다.

```tsx check
// app/app-stack.tsx
"use client";
import { ios } from "route-stack";
import { Stack } from "route-stack/next";

export function AppStack({ children }: { children: React.ReactNode }) {
  return (
    <Stack animate={(from, to) => (to.startsWith("/sheet") ? false : ios)}>
      {children}
    </Stack>
  );
}
```

- intercepting route와 parallel route(`@modal`)는 지원하지 않습니다. 자세한 내용은 [제약](/ko/reference/limitations#routers)에 있습니다.

## 다른 라우터 {#other-routers}

`history.pushState`, `replaceState`, `popstate`로 이동하는 라우터는 코어 `Stack`으로 동작합니다. 렌더한 경로를 쿼리와 함께 넘깁니다.

```tsx
import { Stack } from "route-stack";

<Stack path={location.pathname + location.search}>{page}</Stack>;
```

라우터가 history에 기록한 뒤 동기적으로 렌더한다면 이것으로 충분합니다. history에 기록하기 전에 렌더하거나, 새 페이지를 로드하는 동안 이전 페이지를 렌더하거나, 확인 창으로 이동을 막는 라우터에는 `view`까지 넘기는 어댑터가 필요합니다. 자세한 내용은 [어댑터 만들기](/ko/advanced/writing-an-adapter)에 있습니다.

해시 라우터와 메모리 라우터에서는 동작하지 않습니다. 자세한 내용은 [제약](/ko/reference/limitations)에 있습니다.
