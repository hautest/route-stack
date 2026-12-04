import Link from "next/link";
import { Header } from "./ui";

export default function NotFound() {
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
