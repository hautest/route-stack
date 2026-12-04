import { useEffect, useState } from "react";
import { Link, useLoaderData, type LoaderFunctionArgs } from "react-router";
import { CATEGORIES, getFeed, getNewPostCount, type Item } from "../api";
import { Header } from "../ui";

const PAGE_SIZE = 20;

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const category = url.searchParams.get("category");
  const rows = Number(url.searchParams.get("rows")) || 300;
  return { category, items: await getFeed({ category, limit: rows }) };
}

export function Component() {
  const { category, items } = useLoaderData<typeof loader>();
  return (
    <div className="page">
      <Header title="Home" back={false} />
      <nav className="chips">
        <Link className="chip" to="/" aria-current={!category}>
          All
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c.id}
            className="chip"
            to={`/?category=${c.id}`}
            aria-current={category === c.id}
          >
            {c.label}
          </Link>
        ))}
      </nav>
      <nav className="quick">
        <Link to="/about">About</Link>
        <Link to="/products?id=1">Product</Link>
        <Link to="/orders">Orders</Link>
        <Link to="/settings">Settings</Link>
        <Link to="/lab">Lab</Link>
        <Link to="/slow">Slow page</Link>
        <Link to="/error">Error page</Link>
        <Link to="/crash">App error</Link>
        <Link to="/items/999">Deleted post</Link>
        <Link to="/items/1?fail=1">Load failure</Link>
        <a href="/about">About (full page load)</a>
        <a href="https://example.com">External link</a>
      </nav>
      <Feed key={category ?? ""} category={category} initial={items} />
    </div>
  );
}

function Feed({
  category,
  initial,
}: {
  category: string | null;
  initial: Item[];
}) {
  const [items, setItems] = useState(initial);
  const [liked, setLiked] = useState<ReadonlySet<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [since, setSince] = useState(() => Date.now());
  const [newCount, setNewCount] = useState(0);

  useEffect(() => {
    const timer = setInterval(
      async () => setNewCount(await getNewPostCount(since)),
      30_000,
    );
    return () => clearInterval(timer);
  }, [since]);

  const loadMore = async () => {
    setLoading(true);
    const more = await getFeed({
      category,
      offset: items.length,
      limit: PAGE_SIZE,
    });
    setItems((prev) => [...prev, ...more]);
    setLoading(false);
  };

  const toggleLike = (id: number) =>
    setLiked((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <>
      {newCount > 0 && (
        <div className="banner" role="status">
          {newCount} new posts
          <button
            className="like"
            onClick={() => {
              setSince(Date.now());
              setNewCount(0);
            }}
          >
            OK
          </button>
        </div>
      )}
      {items.map((item) => (
        <article key={item.id} className="card">
          {item.video ? (
            <video src={item.video} autoPlay muted loop playsInline />
          ) : (
            <img src={item.image} alt="" width={390} height={180} />
          )}
          <h2>
            <Link to={`/items/${item.id}`}>{item.title}</Link>
          </h2>
          <div className="row muted">
            <span>{item.author}</span>
            <button
              className="like"
              aria-pressed={liked.has(item.id)}
              onClick={() => toggleLike(item.id)}
            >
              ♥ {item.likes + (liked.has(item.id) ? 1 : 0)}
            </button>
          </div>
        </article>
      ))}
      <button
        className="button secondary more"
        onClick={loadMore}
        disabled={loading}
      >
        {loading ? "Loading…" : "Load more"}
      </button>
    </>
  );
}
