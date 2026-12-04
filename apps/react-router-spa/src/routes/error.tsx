import { Link, useRouteError } from "react-router";
import { Header } from "../ui";

export function Component(): never {
  throw new Error("Render error in /error");
}

export function ErrorBoundary() {
  const error = useRouteError();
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
