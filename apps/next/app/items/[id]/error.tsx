"use client";

import Link from "next/link";

// Production hides server error messages, so the boundary shows its own text.
export default function ItemError() {
  return (
    <div className="error">
      <p>Couldn't load the post.</p>
      <Link href="/">Go home</Link>
    </div>
  );
}
