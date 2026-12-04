import { Header } from "../ui";

export default function About() {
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
