import {
  Link,
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { Header } from "../ui";

export const Route = createFileRoute("/error")({
  component: ErrorPage,
  errorComponent: RouteError,
});

function ErrorPage(): never {
  throw new Error("Render error in /error");
}

function RouteError({ error }: ErrorComponentProps) {
  return (
    <div className="page">
      <Header title="Error" />
      <div className="error">
        <p>
          {error instanceof Error ? error.message : "Something went wrong."}
        </p>
        <Link to="/">Go home</Link>
      </div>
    </div>
  );
}
