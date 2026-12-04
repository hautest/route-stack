import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { isLoggedIn, logout } from "../api";
import { Header, useToast } from "../ui";

export const Route = createFileRoute("/me")({
  beforeLoad: () => {
    if (!isLoggedIn())
      throw redirect({ to: "/login", search: { next: "/me" } });
  },
  component: Me,
});

function Me() {
  const toast = useToast();
  const navigate = Route.useNavigate();
  return (
    <div className="page">
      <Header title="Me" back={false} />
      <div className="content stack">
        <p>Hi, user0.</p>
        <Link to="/orders">Order history</Link>
        <Link to="/settings">Settings</Link>
        <button
          className="button secondary"
          onClick={() => {
            logout();
            toast("Logged out");
            navigate({ to: "/" });
          }}
        >
          Log out
        </button>
      </div>
    </div>
  );
}
