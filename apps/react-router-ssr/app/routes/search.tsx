import { useState } from "react";
import { Form, Link, useSearchParams } from "react-router";
import { Header } from "../ui";

const POPULAR = ["React", "Router", "Stack"];

export default function Search() {
  const [params, setParams] = useSearchParams();
  const [text, setText] = useState(params.get("q") ?? "");

  return (
    <div className="page">
      <Header title="Explore" back={false} />
      <div className="content stack">
        <Form action="/search/results">
          <input
            className="field"
            type="search"
            name="q"
            placeholder="Search"
            autoFocus
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setParams(e.target.value ? { q: e.target.value } : {}, {
                replace: true,
              });
            }}
          />
        </Form>
        <div>
          <p className="muted">Popular searches</p>
          <div className="row">
            {POPULAR.map((q) => (
              <Link
                key={q}
                className="chip"
                to={`/search/results?q=${encodeURIComponent(q)}`}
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
