import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { isLoggedIn } from "../api";
import { Header } from "../ui";

export const Route = createFileRoute("/settings")({ component: Settings });

function Settings() {
  const navigate = Route.useNavigate();
  const loggedIn = isLoggedIn();
  const [push, setPush] = useState(true);
  const [email, setEmail] = useState(false);

  useEffect(() => {
    if (!loggedIn)
      navigate({ to: "/login", search: { next: "/settings" }, replace: true });
  }, [loggedIn, navigate]);

  return (
    <div className="page">
      <Header title="Settings" />
      {loggedIn ? (
        <div className="content stack">
          <label className="row">
            <input
              type="checkbox"
              checked={push}
              onChange={(e) => setPush(e.target.checked)}
            />
            Push notifications
          </label>
          <label className="row">
            <input
              type="checkbox"
              checked={email}
              onChange={(e) => setEmail(e.target.checked)}
            />
            Email notifications
          </label>
        </div>
      ) : (
        <p className="loading">Checking login…</p>
      )}
    </div>
  );
}
