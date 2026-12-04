import { useEffect, useState } from "react";
import { CATEGORIES, getFeed, getNewPostCount, type Item } from "../api";
import { Header } from "../Header";
import { Link } from "../router";

const PAGE_SIZE = 20;

export function Home({
  category,
  rows,
}: {
  category: string | null;
  rows: number;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [liked, setLiked] = useState<ReadonlySet<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [since, setSince] = useState(() => Date.now());
  const [newCount, setNewCount] = useState(0);

  useEffect(() => {
    let active = true;
    getFeed({ category, limit: rows }).then((feed) => active && setItems(feed));
    return () => {
      active = false;
    };
  }, [category, rows]);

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
    <div className="page">
      <Header title="Home" back={false} />
      <nav className="chips">
        <Link className="chip" href="/" aria-current={!category}>
          All
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c.id}
            className="chip"
            href={`/?category=${c.id}`}
            aria-current={category === c.id}
          >
            {c.label}
          </Link>
        ))}
      </nav>
      <nav className="quick">
        <Link href="/about">About</Link>
        <Link href="/products?id=1">Product</Link>
        <Link href="/lab">Lab</Link>
        <a href="/about">About (full page load)</a>
        <a href="https://example.com">External link</a>
      </nav>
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
            <Link href={`/items/${item.id}`}>{item.title}</Link>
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
    </div>
  );
}
