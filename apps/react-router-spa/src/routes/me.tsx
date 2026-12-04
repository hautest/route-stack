import { Form, Link, redirect } from "react-router";
import { isLoggedIn, logout } from "../api";
import { Header, useToast } from "../ui";

export function loader() {
  if (!isLoggedIn()) throw redirect("/login?next=/me");
  return null;
}

export function action() {
  logout();
  return redirect("/");
}

export function Component() {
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
