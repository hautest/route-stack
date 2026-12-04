import { Link } from "react-router";
import { Header } from "../ui";

export default function ErrorPage(): never {
  throw new Error("Render error in /error");
}

// Fixed text: production SSR replaces server error messages with a generic one.
export function ErrorBoundary() {
  return (
    <div className="page">
      <Header title="Error" />
      <div className="error">
        <p>Render error in /error.</p>
        <Link to="/">Go home</Link>
      </div>
    </div>
  );
}
