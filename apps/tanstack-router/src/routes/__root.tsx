import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
} from "@tanstack/react-router";
import { Stack } from "route-stack/tanstack-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { TanStackDevtools } from "@tanstack/react-devtools";
import {
  ConfirmProvider,
  errorMessage,
  Header,
  TabBar,
  ToastProvider,
} from "../ui";

import "../styles.css";

export const Route = createRootRoute({
  head: () => ({ meta: [{ title: "Community · TanStack Router" }] }),
  component: RootComponent,
  // Errors no route handles itself (e.g. /crash) end up here and replace the whole app.
  errorComponent: ({ error }) => (
    <main className="error">
      <h1>App error</h1>
      <p>{errorMessage(error)}</p>
      <a href="/">Go home</a>
    </main>
  ),
  notFoundComponent: () => (
    <div className="page">
      <Header title="Not found" />
      <div className="error">
        <p>Page not found.</p>
        <Link to="/">Go home</Link>
      </div>
    </div>
  ),
});

function RootComponent() {
  return (
    <>
      <HeadContent />
      <ToastProvider>
        <ConfirmProvider>
          <Stack>
            <Outlet />
          </Stack>
          <TabBar />
        </ConfirmProvider>
      </ToastProvider>
      <TanStackDevtools
        config={{
          position: "bottom-right",
        }}
        plugins={[
          {
            name: "TanStack Router",
            render: <TanStackRouterDevtoolsPanel />,
          },
        ]}
      />
    </>
  );
}
