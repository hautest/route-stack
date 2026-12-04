// Fake API kept in server memory. Deterministic so every run sees the same content.

export const CATEGORIES = [
  { id: "daily", label: "Daily" },
  { id: "dev", label: "Dev" },
  { id: "qna", label: "Q&A" },
  { id: "photo", label: "Photos" },
];

const TOPICS = ["React", "Router", "Stack", "Animation", "Cache", "Scroll"];
const ITEM_COUNT = 2000;
const DELETED_ID = 999;
const VIDEO_ID = 3;
const SESSION_COOKIE = "rrssr_session";

export type Item = {
  id: number;
  title: string;
  body: string[];
  category: string;
  author: string;
  likes: number;
  image: string;
  video?: string;
};

export type ItemDetail = Item & {
  comments: string[];
  related: Item[];
  views: number;
};

export type Product = {
  id: number;
  name: string;
  price: number;
  description: string;
};

export type Order = { id: string; name: string; price: number };

const edits = new Map<number, { title: string; body: string[] }>();
const views = new Map<number, number>();

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function image(id: number) {
  const hue = (id * 37) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="390" height="180"><rect width="100%" height="100%" fill="hsl(${hue} 70% 80%)"/><text x="50%" y="55%" font-size="40" text-anchor="middle" fill="hsl(${hue} 60% 30%)">#${id}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function exists(id: number) {
  return (
    Number.isInteger(id) && id >= 1 && id <= ITEM_COUNT && id !== DELETED_ID
  );
}

function makeItem(id: number): Item {
  const topic = TOPICS[id % TOPICS.length];
  const edit = edits.get(id);
  return {
    id,
    title: edit?.title ?? `${topic} post ${id}`,
    body: edit?.body ?? [
      `Post #${id}, about ${topic}.`,
      "The body is long, so you have to scroll a while to reach the comments. ".repeat(
        12,
      ),
      "Screens should stack like in an app, and going back should show the previous screen as it was. ".repeat(
        12,
      ),
      "This is the last paragraph. ".repeat(10),
    ],
    category: CATEGORIES[id % CATEGORIES.length].id,
    author: `user${id % 17}`,
    likes: (id * 7) % 100,
    image: image(id),
    video: id === VIDEO_ID ? "/clip.mp4" : undefined,
  };
}

function nextIds(id: number, count: number) {
  const ids: number[] = [];
  for (let next = id + 1; ids.length < count; next++) {
    const wrapped = ((next - 1) % ITEM_COUNT) + 1;
    if (exists(wrapped)) ids.push(wrapped);
  }
  return ids;
}

export class NotFoundError extends Error {}

export async function getFeed({
  category,
  offset = 0,
  limit,
}: {
  category?: string | null;
  offset?: number;
  limit: number;
}) {
  const items: Item[] = [];
  let skipped = 0;
  for (let id = 1; id <= ITEM_COUNT && items.length < limit; id++) {
    if (!exists(id)) continue;
    const item = makeItem(id);
    if (category && item.category !== category) continue;
    if (skipped++ < offset) continue;
    items.push(item);
  }
  return items;
}

// New posts arrive every 30 seconds after the given time.
export async function getNewPostCount(since: number) {
  return Math.floor((Date.now() - since) / 30_000);
}

export async function getItem(id: number, { delay = 300, fail = false } = {}) {
  await wait(delay);
  if (fail) throw new Error("Couldn't load the post.");
  if (!exists(id)) throw new NotFoundError(`Post ${id} not found.`);
  const item = makeItem(id);
  return {
    ...item,
    comments: Array.from(
      { length: (id % 5) + 4 },
      (_, i) => `Comment ${i + 1}: Enjoyed reading ${item.title}.`,
    ),
    related: nextIds(id, 3).map(makeItem),
    views: views.get(id) ?? 0,
  } satisfies ItemDetail;
}

export async function logView(id: number) {
  const count = (views.get(id) ?? 0) + 1;
  views.set(id, count);
  return count;
}

export async function updateItem(id: number, title: string, body: string) {
  await wait(300);
  edits.set(id, { title, body: body.split(/\n+/).filter(Boolean) });
}

export async function search(q: string, sort: string) {
  const results: Item[] = [];
  for (let id = 1; id <= ITEM_COUNT && results.length < 200; id++) {
    if (!exists(id)) continue;
    const item = makeItem(id);
    if (item.title.includes(q)) results.push(item);
  }
  if (sort === "popular")
    results.sort((a, b) => b.likes - a.likes || a.id - b.id);
  else results.sort((a, b) => b.id - a.id);
  return results.slice(0, 40);
}

export async function getProduct(id: number) {
  await wait(300);
  if (!Number.isInteger(id) || id < 1 || id > 50) return null;
  return {
    id,
    name: `Product ${id}`,
    price: 1000 * ((id % 9) + 1),
    description: `Description of product ${id}. `.repeat(8),
  } satisfies Product;
}

export async function getOrders({ delay = 1200, loggedIn = false } = {}) {
  await wait(delay);
  if (!loggedIn) return { status: "unauthorized" as const };
  const orders: Order[] = Array.from({ length: 5 }, (_, i) => ({
    id: `A-${1000 + i}`,
    name: `Product ${i + 1}`,
    price: 1000 * (i + 1),
  }));
  return { status: "ok" as const, orders };
}

export async function slow() {
  await wait(3000);
  return { message: "This response took 3 seconds to arrive." };
}

export function isLoggedIn(request: Request) {
  const cookie = request.headers.get("Cookie") ?? "";
  return cookie.split(/;\s*/).includes(`${SESSION_COOKIE}=1`);
}

// Not HttpOnly: the /settings client guard reads it in the browser.
export const loginCookie = `${SESSION_COOKIE}=1; Path=/; Max-Age=86400; SameSite=Lax`;
export const logoutCookie = `${SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;

// Only same-origin paths are accepted as a post-login destination.
export function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}
