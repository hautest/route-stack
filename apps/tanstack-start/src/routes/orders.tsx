import { createFileRoute, redirect } from "@tanstack/react-router";
import { getOrders } from "../api";
import { Header } from "../ui";

export const Route = createFileRoute("/orders")({
  validateSearch: (search: Record<string, unknown>): { delay?: number } => ({
    delay: Number(search.delay) || undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps, location }) => {
    const result = await getOrders({ data: deps.delay ?? 1200 });
    if (result.status === "unauthorized") {
      throw redirect({ to: "/login", search: { next: location.href } });
    }
    return result.orders;
  },
  pendingComponent: OrdersPending,
  component: Orders,
});

function OrdersPending() {
  return (
    <div className="page">
      <Header title="Order history" />
      <p className="loading">Loading orders…</p>
    </div>
  );
}

function Orders() {
  const orders = Route.useLoaderData();
  return (
    <div className="page">
      <Header title="Order history" />
      <ul className="list">
        {orders.map((order) => (
          <li key={order.id}>
            {order.id} · {order.name} · ₩{order.price.toLocaleString()}
          </li>
        ))}
      </ul>
    </div>
  );
}
