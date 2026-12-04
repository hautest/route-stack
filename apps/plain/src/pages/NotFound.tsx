import { Header } from "../Header";
import { Link } from "../router";

export function NotFound() {
  return (
    <div className="page">
      <Header title="Not found" />
      <div className="error">
        <p>Page not found.</p>
        <Link href="/">Go home</Link>
      </div>
    </div>
  );
}
