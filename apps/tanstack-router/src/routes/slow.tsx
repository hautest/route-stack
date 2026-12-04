import { createFileRoute } from "@tanstack/react-router";
import { slow } from "../api";
import { Header } from "../ui";

export const Route = createFileRoute("/slow")({
  loader: () => slow(),
  component: Slow,
});

function Slow() {
  const { message } = Route.useLoaderData();
  return (
    <div className="page">
      <Header title="Slow page" />
      <div className="content">{message}</div>
    </div>
  );
}
