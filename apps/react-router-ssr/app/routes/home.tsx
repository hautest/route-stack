import { useEffect, useState } from "react";
import { Link, useFetcher } from "react-router";
import { CATEGORIES, getFeed, type Item } from "../data.server";
import { Header } from "../ui";
import type { Route } from "./+types/home";
import type { loader as newPostsLoader } from "./api.new-posts";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const category = url.searchParams.get("category");
  const rows = Number(url.searchParams.get("rows")) || 300;
  return {
    categories: CATEGORIES,
    category,
    items: await getFeed({ category, limit: rows }),
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { categories, category, items } = loaderData;
  return (
    <div className="page">
      <Header title="Home" back={false} />
      <nav className="chips">
        <Link className="chip" to="/" aria-current={!category}>
          All
        </Link>
        {categories.map((c) => (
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
  const [since, setSince] = useState(() => Date.now());
  const [loading, setLoading] = useState(false);
  const newPosts = useFetcher<typeof newPostsLoader>();
  const { load: loadNewPosts } = newPosts;

  useEffect(() => {
    const timer = setInterval(
      () => loadNewPosts(`/api/new-posts?since=${since}`),
      30_000,
    );
    return () => clearInterval(timer);
  }, [since, loadNewPosts]);

  // A response for an earlier `since` is stale after the banner was dismissed.
  const newCount = newPosts.data?.since === since ? newPosts.data.count : 0;

  // Appends pages, which a fetcher's single `data` slot doesn't model, so this is a plain fetch.
  const loadMore = async () => {
    setLoading(true);
    const params = new URLSearchParams({ offset: String(items.length) });
    if (category) params.set("category", category);
    const res = await fetch(`/api/feed?${params}`);
    const more: Item[] = await res.json();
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
          <button className="like" onClick={() => setSince(Date.now())}>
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
