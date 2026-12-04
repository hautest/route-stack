"use client";

import { useSearchParams } from "next/navigation";
import { login } from "../actions";
import { useToast } from "../ui";

export function LoginForm() {
  const next = useSearchParams().get("next");
  const toast = useToast();
  return (
    <form
      action={login.bind(null, next)}
      className="content stack"
      onSubmit={() => toast("Logged in")}
    >
      <p>Log in to see Me, Orders, and Settings.</p>
      <button className="button" type="submit">
        Log in
      </button>
    </form>
  );
}
