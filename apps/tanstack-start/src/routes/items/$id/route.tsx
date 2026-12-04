import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import { getItem } from "../../../api";
import { ItemContext } from "../../../item-context";
import { Header } from "../../../ui";

type ItemSearch = { tab?: "info"; fail?: 1; delay?: number };

// Shared by the detail page and the edit form.
export const Route = createFileRoute("/items/$id")({
  validateSearch: (search: Record<string, unknown>): ItemSearch => ({
    tab: search.tab === "info" ? "info" : undefined,
    fail: String(search.fail) === "1" ? 1 : undefined,
    delay: Number(search.delay) || undefined,
  }),
  loaderDeps: ({ search: { fail, delay } }) => ({ fail, delay }),
  loader: ({ params, deps }) =>
    getItem({
      data: { id: Number(params.id), delay: deps.delay, fail: deps.fail === 1 },
    }),
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: loaderData.title }] : [],
  }),
  component: ItemLayout,
  errorComponent: ItemError,
  notFoundComponent: ItemNotFound,
});

function ItemLayout() {
  const item = Route.useLoaderData();
  return (
    <div className="page" key={item.id}>
      <Header title={item.title} />
      <ItemContext value={item}>
        <Outlet />
      </ItemContext>
    </div>
  );
}

// Server function errors reach the client without their original message in production.
function ItemError() {
  return (
    <div className="page">
      <Header title="Error" />
      <div className="error">
        <p>Couldn't load the post.</p>
        <Link to="/">Go home</Link>
      </div>
    </div>
  );
}

function ItemNotFound() {
  const { id } = Route.useParams();
  return (
    <div className="page">
      <Header title="No post" />
      <div className="error">
        <p>Post {id} not found.</p>
        <Link to="/">Go home</Link>
      </div>
    </div>
  );
}
