import { Header } from "../Header";

export function Me() {
  return (
    <div className="page">
      <Header title="Me" back={false} />
      <div className="content">
        <p>This app has no login.</p>
      </div>
    </div>
  );
}
