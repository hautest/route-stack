"use client";

import { logout } from "../actions";
import { useToast } from "../ui";

export function LogoutButton() {
  const toast = useToast();
  return (
    <form action={logout} onSubmit={() => toast("Logged out")}>
      <button className="button secondary" type="submit">
        Log out
      </button>
    </form>
  );
}
