import { Form, Link, redirect } from "react-router";
import { isLoggedIn, logoutCookie } from "../data.server";
import { Header, useToast } from "../ui";
import type { Route } from "./+types/me";

export function loader({ request }: Route.LoaderArgs) {
  if (!isLoggedIn(request)) throw redirect("/login?next=/me");
  return null;
}

export function action() {
  return redirect("/", { headers: { "Set-Cookie": logoutCookie } });
}

export default function Me() {
  const toast = useToast();
  return (
    <div className="page">
      <Header title="Me" back={false} />
      <div className="content stack">
        <p>Hi, user0.</p>
        <Link to="/orders">Order history</Link>
        <Link to="/settings">Settings</Link>
        <Form method="post" onSubmit={() => toast("Logged out")}>
          <button className="button secondary" type="submit">
            Log out
          </button>
        </Form>
      </div>
    </div>
  );
}
