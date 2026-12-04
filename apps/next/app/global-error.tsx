"use client";

import "./globals.css";

// Errors no segment handles (e.g. /crash) replace the root layout, so this renders its own document.
export default function GlobalError() {
  return (
    <html lang="en">
      <body>
        <main className="error">
          <h1>App error</h1>
          <p>Something went wrong while showing the app.</p>
          <a href="/">Go home</a>
        </main>
      </body>
    </html>
  );
}
