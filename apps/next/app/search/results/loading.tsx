import { Header } from "../../ui";

export default function Loading() {
  return (
    <div className="page">
      <Header title="Search results" />
      <p className="loading">Searching…</p>
    </div>
  );
}
