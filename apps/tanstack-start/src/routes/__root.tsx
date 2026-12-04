import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { Stack } from "route-stack/tanstack-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { ConfirmProvider, Header, TabBar, ToastProvider } from "../ui";

import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "Community · TanStack Start",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootDocument,
  component: RootComponent,
  // Errors no route handles itself (e.g. /crash) end up here and replace the whole app.
  errorComponent: RootError,
  notFoundComponent: NotFound,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <TanStackDevtools
          config={{
            position: "bottom-right",
          }}
          plugins={[
            {
              name: "Tanstack Router",
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <ToastProvider>
      <ConfirmProvider>
        <Stack>
          <Outlet />
        </Stack>
        <TabBar />
      </ConfirmProvider>
    </ToastProvider>
  );
}

function RootError({ error }: ErrorComponentProps) {
  return (
    <main className="error">
      <h1>App error</h1>
      <p>{error instanceof Error ? error.message : "Unknown error"}</p>
      <Link to="/">Go home</Link>
    </main>
  );
}

function NotFound() {
  return (
    <div className="page">
      <Header title="Not found" />
      <div className="error">
        <p>Page not found.</p>
        <Link to="/">Go home</Link>
      </div>
    </div>
  );
}
