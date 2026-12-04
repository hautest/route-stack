import { createFileRoute, Link } from "@tanstack/react-router";
import { errorMessage, Header } from "../ui";

export const Route = createFileRoute("/error")({
  component: ErrorPage,
  errorComponent: ({ error }) => (
    <div className="page">
      <Header title="Error" />
      <div className="error">
        <p>{errorMessage(error)}</p>
        <Link to="/">Go home</Link>
      </div>
    </div>
  ),
});

function ErrorPage(): never {
  throw new Error("Render error in /error");
}
