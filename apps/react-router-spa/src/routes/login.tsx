import {
  Form,
  Link,
  redirect,
  replace,
  type LoaderFunctionArgs,
} from "react-router";
import { isLoggedIn, login, safeNext } from "../api";
import { Header, useToast } from "../ui";

export function loader({ request }: LoaderFunctionArgs) {
  const next = safeNext(new URL(request.url).searchParams.get("next"));
  if (isLoggedIn()) throw redirect(next);
  return null;
}

export function action({ request }: LoaderFunctionArgs) {
  login();
  return replace(safeNext(new URL(request.url).searchParams.get("next")));
}

export function Component() {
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
