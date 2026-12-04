import { data, Link } from "react-router";
import { Header } from "../ui";

export function loader() {
  return data(null, { status: 404 });
}

export default function NotFound() {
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
