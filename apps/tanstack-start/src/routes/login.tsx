import {
  createFileRoute,
  Link,
  redirect,
  useRouter,
} from "@tanstack/react-router";
import { getSession, login, safeNext } from "../api";
import { Header, useToast } from "../ui";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): { next?: string } => ({
    next: typeof search.next === "string" ? search.next : undefined,
  }),
  beforeLoad: async ({ search }) => {
    if (await getSession()) throw redirect({ href: safeNext(search.next) });
  },
  component: Login,
});

function Login() {
  const { next } = Route.useSearch();
  const router = useRouter();
  const toast = useToast();
  return (
    <div className="page">
      <Header title="Log in" />
      <form
        className="content stack"
        onSubmit={async (e) => {
          e.preventDefault();
          await login();
          toast("Logged in");
          await router.navigate({ href: safeNext(next), replace: true });
        }}
      >
        <p>Log in to see Me, Orders, and Settings.</p>
        <button className="button" type="submit">
          Log in
        </button>
        <Link to="/about">About this app</Link>
      </form>
    </div>
  );
}
