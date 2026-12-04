import { Link } from "react-router";
import { Header } from "../ui";

export function Component() {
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
