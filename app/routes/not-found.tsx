import type { Route } from "./+types/not-found";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Page not found" }];
}

export default function NotFound() {
  return (
    <main style={{ padding: 24 }}>
      <h1 style={{ marginBottom: 8 }}>404 — Not found</h1>
      <p>The page you’re looking for doesn’t exist.</p>
    </main>
  );
}
