import { useEffect, useState } from "react";
import { getItem, logView, NotFoundError, type ItemDetail } from "../api";
import { Header } from "../Header";
import { Link } from "../router";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ok"; item: ItemDetail };

export function ItemPage({ id, tab }: { id: number; tab: string | null }) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let active = true;
    getItem(id).then(
      (item) => active && setState({ status: "ok", item }),
      (error: Error) =>
        active &&
        setState({
          status: "error",
          message:
            error instanceof NotFoundError
              ? error.message
              : "Couldn't load the post.",
        }),
    );
    return () => {
      active = false;
    };
  }, [id]);

  if (state.status === "loading") {
    return (
      <div className="page">
        <Header title="" />
        <p className="loading">Loading…</p>
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <div className="page">
        <Header title="No post" />
        <div className="error">
          <p>{state.message}</p>
          <Link href="/">Go home</Link>
        </div>
      </div>
    );
  }
  return <ItemView item={state.item} tab={tab === "info" ? "info" : "body"} />;
}

function ItemView({ item, tab }: { item: ItemDetail; tab: "body" | "info" }) {
  const [showAll, setShowAll] = useState(false);
  const [views, setViews] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    logView(item.id).then((count) => active && setViews(count));
    return () => {
      active = false;
    };
  }, [item.id]);

  // An anchor in the initial URL can only be scrolled to once the content exists.
  useEffect(() => {
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
  }, []);

  const comments = showAll ? item.comments : item.comments.slice(0, 2);

  return (
    <div className="page">
      <title>{item.title}</title>
      <Header title={item.title} />
      <nav className="tabs">
        <Link href={`/items/${item.id}`} aria-current={tab === "body"}>
          Content
        </Link>
        <Link href={`/items/${item.id}?tab=info`} aria-current={tab === "info"}>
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
        </div>
        <h3>Related posts</h3>
        <ul>
          {item.related.map((r) => (
            <li key={r.id}>
              <Link href={`/items/${r.id}`}>{r.title}</Link>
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
    </div>
  );
}
