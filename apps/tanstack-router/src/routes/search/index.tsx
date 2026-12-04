import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Header } from "../../ui";

const POPULAR = ["React", "Router", "Stack"];

export const Route = createFileRoute("/search/")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => ({
    q: search.q == null ? undefined : String(search.q),
  }),
  component: Search,
});

function Search() {
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [text, setText] = useState(q ?? "");

  return (
    <div className="page">
      <Header title="Explore" back={false} />
      <div className="content stack">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate({ to: "/search/results", search: { q: text } });
          }}
        >
          <input
            className="field"
            type="search"
            name="q"
            placeholder="Search"
            autoFocus
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              navigate({
                search: { q: e.target.value || undefined },
                replace: true,
              });
            }}
          />
        </form>
        <div>
          <p className="muted">Popular searches</p>
          <div className="row">
            {POPULAR.map((term) => (
              <Link
                key={term}
                className="chip"
                to="/search/results"
                search={{ q: term }}
              >
                {term}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
