"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FeedItem } from "@/lib/data";
import { useItem } from "./item-context";

export function ItemDetail({
  tab,
  comments,
  related,
}: {
  tab: "body" | "info";
  comments: string[];
  related: FeedItem[];
}) {
  const item = useItem();
  const [showAll, setShowAll] = useState(false);
  const [views, setViews] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/views/${item.id}`, { method: "POST" })
      .then((res) => res.json())
      .then(({ count }) => active && setViews(count));
    return () => {
      active = false;
    };
  }, [item.id]);

  const shown = showAll ? comments : comments.slice(0, 2);

  return (
    <>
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
          <Link href={`/items/${item.id}/edit`}>Edit</Link>
        </div>
        <h3>Related posts</h3>
        <ul>
          {related.map((r) => (
            <li key={r.id}>
              <Link href={`/items/${r.id}`}>{r.title}</Link>
            </li>
          ))}
        </ul>
        <section id="comments">
          <h3>Comments ({comments.length})</h3>
          <ul>
            {shown.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          {!showAll && (
            <button
              className="button secondary"
              onClick={() => setShowAll(true)}
            >
              Show {comments.length - 2} more comments
            </button>
          )}
        </section>
      </div>
    </>
  );
}
