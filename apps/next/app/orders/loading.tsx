import { Header } from "../ui";

export default function Loading() {
  return (
    <div className="page">
      <Header title="Order history" />
      <p className="loading">Loading orders…</p>
    </div>
  );
}
