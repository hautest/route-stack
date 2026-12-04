import Link from "next/link";
import { Suspense } from "react";
import { CATEGORIES, getFeed } from "@/lib/data";
import { Feed } from "./feed";
import { Header } from "./ui";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <div className="page">
      <Header title="Home" back={false} />
      <Suspense fallback={<p className="loading">Loading…</p>}>
        <FeedSection searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function FeedSection({
  searchParams,
}: Pick<PageProps<"/">, "searchParams">) {
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : null;
  const rows = Number(params.rows) || 300;
  const items = await getFeed({ category, limit: rows });

  return (
    <>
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
        <Link href="/orders">Orders</Link>
        <Link href="/settings">Settings</Link>
        <Link href="/lab">Lab</Link>
        <Link href="/slow">Slow page</Link>
        <Link href="/error">Error page</Link>
        <Link href="/crash">App error</Link>
        <Link href="/items/999">Deleted post</Link>
        <Link href="/items/1?fail=1">Load failure</Link>
        {/* Plain anchors on purpose: a full document navigation. */}
        <a href="/about">About (full page load)</a>
        <a href="https://example.com">External link</a>
      </nav>
      <Feed key={category ?? ""} category={category} initial={items} />
    </>
  );
}
