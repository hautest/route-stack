import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { logView } from "../../../api";
import { useItem } from "../../../item-context";

export const Route = createFileRoute("/items/$id/")({
  validateSearch: (search: Record<string, unknown>): { tab?: "info" } => ({
    tab: search.tab === "info" ? "info" : undefined,
  }),
  component: ItemDetailPage,
});

function ItemDetailPage() {
  const item = useItem();
  const tab = Route.useSearch().tab === "info" ? "info" : "body";
  const [showAll, setShowAll] = useState(false);
  const [views, setViews] = useState<number | null>(null);
  const id = String(item.id);

  useEffect(() => {
    let active = true;
    logView(item.id).then((count) => active && setViews(count));
    return () => {
      active = false;
    };
  }, [item.id]);

  const comments = showAll ? item.comments : item.comments.slice(0, 2);

  return (
    <>
      <nav className="tabs">
        <Link
          to="/items/$id"
          params={{ id }}
          className={tab === "body" ? "on" : undefined}
        >
          Content
        </Link>
        <Link
          to="/items/$id"
          params={{ id }}
          search={{ tab: "info" }}
          className={tab === "info" ? "on" : undefined}
        >
          Info
        </Link>
      </nav>
      <div className="content">
        {tab === "body" ? (
          <>
            <img
              src={item.image}
              alt=""
              width={390}
              height={180}
              style={{ width: "100%", height: "auto" }}
            />
            {item.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </>
        ) : (
          <dl>
            <dt>Author</dt>
            <dd>{item.author}</dd>
            <dt>Category</dt>
            <dd>{item.category}</dd>
            <dt>Likes</dt>
            <dd>{item.likes}</dd>
          </dl>
        )}
        <p className="muted">Views {views ?? "-"}</p>
        <div className="row">
          <button
            type="button"
            onClick={() =>
              document.getElementById("comments")?.scrollIntoView()
            }
          >
            Go to comments ↓
          </button>
          <Link to="/items/$id/edit" params={{ id }}>
            Edit
          </Link>
        </div>
        <h3>Related posts</h3>
        <ul>
          {item.related.map((r) => (
            <li key={r.id}>
              <Link to="/items/$id" params={{ id: String(r.id) }}>
                {r.title}
              </Link>
            </li>
          ))}
        </ul>
        <section id="comments">
          <h3>Comments ({item.comments.length})</h3>
          <ul>
            {comments.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          {!showAll && (
            <button
              className="button secondary"
              onClick={() => setShowAll(true)}
            >
              Show {item.comments.length - 2} more comments
            </button>
          )}
        </section>
      </div>
    </>
  );
}
