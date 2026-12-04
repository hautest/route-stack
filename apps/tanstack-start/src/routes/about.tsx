import { createFileRoute } from "@tanstack/react-router";
import { Header } from "../ui";

export const Route = createFileRoute("/about")({ component: About });

function About() {
  return (
    <div className="page">
      <Header title="About" />
      <div className="content">
        <p>
          A small community app. You can read posts, like them, and expand the
          comments.
        </p>
        <p>This is a static page with no data.</p>
      </div>
    </div>
  );
}
