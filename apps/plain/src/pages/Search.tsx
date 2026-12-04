import { useState } from "react";
import { Header } from "../Header";
import { Link, navigate } from "../router";

const POPULAR = ["React", "Router", "Stack"];

export function Search() {
  const [text, setText] = useState(
    () => new URLSearchParams(location.search).get("q") ?? "",
  );

  return (
    <div className="page">
      <Header title="Explore" back={false} />
      <div className="content stack">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate(`/search/results?q=${encodeURIComponent(text)}`);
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
              const q = e.target.value;
              navigate(q ? `/search?q=${encodeURIComponent(q)}` : "/search", {
                replace: true,
              });
            }}
          />
        </form>
        <div>
          <p className="muted">Popular searches</p>
          <div className="row">
            {POPULAR.map((q) => (
              <Link
                key={q}
                className="chip"
                href={`/search/results?q=${encodeURIComponent(q)}`}
              >
                {q}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
