import {
  isRouteErrorResponse,
  Link,
  Outlet,
  ScrollRestoration,
  useRouteError,
} from "react-router";
import { Stack } from "route-stack/react-router";
import { ConfirmProvider, TabBar, ToastProvider } from "../ui";

export function Component() {
  return (
    <ToastProvider>
      <ConfirmProvider>
        <Stack>
          <Outlet />
        </Stack>
        <TabBar />
        <ScrollRestoration />
      </ConfirmProvider>
    </ToastProvider>
  );
}

export function HydrateFallback() {
  return <div className="loading">Loading…</div>;
}

// Errors no route handles itself (e.g. /crash) end up here and replace the whole app.
export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "Unknown error";
  return (
    <main className="error">
      <h1>App error</h1>
      <p>{message}</p>
      <Link to="/">Go home</Link>
    </main>
  );
}
