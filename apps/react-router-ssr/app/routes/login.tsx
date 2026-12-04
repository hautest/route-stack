import { Form, Link, redirect, replace } from "react-router";
import { isLoggedIn, loginCookie, safeNext } from "../data.server";
import { Header, useToast } from "../ui";
import type { Route } from "./+types/login";

export function loader({ request }: Route.LoaderArgs) {
  const next = safeNext(new URL(request.url).searchParams.get("next"));
  if (isLoggedIn(request)) throw redirect(next);
  return null;
}

export function action({ request }: Route.ActionArgs) {
  const next = safeNext(new URL(request.url).searchParams.get("next"));
  return replace(next, { headers: { "Set-Cookie": loginCookie } });
}

export default function Login() {
  const toast = useToast();
  return (
    <div className="page">
      <Header title="Log in" />
      <Form
        method="post"
        className="content stack"
        onSubmit={() => toast("Logged in")}
      >
        <p>Log in to see Me, Orders, and Settings.</p>
        <button className="button" type="submit">
          Log in
        </button>
        <Link to="/about">About this app</Link>
      </Form>
    </div>
  );
}
