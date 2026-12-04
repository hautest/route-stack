import {
  Link,
  createFileRoute,
  redirect,
  useNavigate,
} from "@tanstack/react-router";
import { getSession, logout } from "../api";
import { Header, useToast } from "../ui";

export const Route = createFileRoute("/me")({
  beforeLoad: async () => {
    if (!(await getSession()))
      throw redirect({ to: "/login", search: { next: "/me" } });
  },
  component: Me,
});

function Me() {
  const toast = useToast();
  const navigate = useNavigate();
  return (
    <div className="page">
      <Header title="Me" back={false} />
      <div className="content stack">
        <p>Hi, user0.</p>
        <Link to="/orders">Order history</Link>
        <Link to="/settings">Settings</Link>
        <button
          className="button secondary"
          onClick={async () => {
            await logout();
            toast("Logged out");
            await navigate({ to: "/", replace: true });
          }}
        >
          Log out
        </button>
      </div>
    </div>
  );
}
