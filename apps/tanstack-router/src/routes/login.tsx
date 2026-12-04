import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { isLoggedIn, login, safeNext } from "../api";
import { Header, useToast } from "../ui";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): { next?: string } => ({
    next: typeof search.next === "string" ? search.next : undefined,
  }),
  beforeLoad: ({ search }) => {
    if (isLoggedIn()) throw redirect({ href: safeNext(search.next ?? null) });
  },
  component: Login,
});

function Login() {
  const { next } = Route.useSearch();
  const navigate = Route.useNavigate();
  const toast = useToast();
  return (
    <div className="page">
      <Header title="Log in" />
      <div className="content stack">
        <p>Log in to see Me, Orders, and Settings.</p>
        <button
          className="button"
          onClick={() => {
            login();
            toast("Logged in");
            navigate({ href: safeNext(next ?? null), replace: true });
          }}
        >
          Log in
        </button>
        <Link to="/about">About this app</Link>
      </div>
    </div>
  );
}
