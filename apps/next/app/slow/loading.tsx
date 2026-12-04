import { Header } from "../ui";

export default function Loading() {
  return (
    <div className="page">
      <Header title="Slow page" />
      <p className="loading">Loading…</p>
    </div>
  );
}
