import Link from "next/link";
import { Header } from "../ui";
import { LogoutButton } from "./logout-button";

// Access is checked in proxy.ts before this page renders.
export default function Me() {
  return (
    <div className="page">
      <Header title="Me" back={false} />
      <div className="content stack">
        <p>Hi, user0.</p>
        <Link href="/orders">Order history</Link>
        <Link href="/settings">Settings</Link>
        <LogoutButton />
      </div>
    </div>
  );
}
