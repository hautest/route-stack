# 시작하기 {#getting-started}

## 설치 {#install}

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

요구 사항:

- React와 React DOM 19.2 이상. **19.3을 권장합니다.** 19.2에는 보관된 Screen과 관련된 [버그가 두 가지](/ko/reference/troubleshooting#portal-stays) 있습니다.
- 지원하는 라우터 중 하나, 또는 브라우저 history에 기록하는 라우터. 자세한 내용은 [라우터](./routers)에 있습니다.

## 라우트 감싸기 {#wrap-your-routes}

루트에서 라우터가 렌더하는 영역을 `<Stack>` 하나로 감쌉니다. `<Stack>`은 쓰는 라우터에 맞는 경로에서 import합니다.

::: code-group

```tsx [React Router] check
// app/root.tsx, 또는 루트 라우트의 컴포넌트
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

Next.js에서는 프로젝트 루트의 `instrumentation-client.ts`에도 한 줄을 추가합니다.

```ts check
// instrumentation-client.ts
export { onRouterTransitionStart } from "route-stack/next";
```

::: info 참고
Next.js에서 `layout.tsx`는 Server Component로 그대로 둬도 됩니다. 함수를 받는 prop(`animate`, 함수형 `swipe`, `sameScreen`)에는 Client Component가 필요합니다. 자세한 내용은 [라우터](./routers#next-js-app-router)에 있습니다.
:::

이제 링크, `navigate()`, `router.push()`, 브라우저 뒤로 가기 버튼까지 모든 이동이 슬라이드됩니다. 뒤로 가면 떠날 때 모습 그대로의 Screen으로 돌아갑니다.

## 다음 단계 {#next-steps}

- [Screen](./screens): 새 Screen의 기준과 `sameScreen`
- [라우터](./routers): 라우터별 설정
- [스크롤과 레이어](./scroll-and-layers#outside-the-stack): 헤더와 탭바를 두는 곳
- [트러블슈팅](/ko/reference/troubleshooting#ios-safari-two-swipes): iOS Safari에서 스택의 스와이프 끄기
- [웹뷰에서 쓰기](./webview): 앱에 필요한 설정 두 가지
