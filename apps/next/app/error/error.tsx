"use client";

import Link from "next/link";
import { Header } from "../ui";

// Production hides server error messages, so the boundary shows its own text.
export default function RouteError() {
  return (
    <div className="page">
      <Header title="Error" />
      <div className="error">
        <p>Render error in /error</p>
        <Link href="/">Go home</Link>
      </div>
    </div>
  );
}
