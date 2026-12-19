"use client";

import { useRouter } from "next/navigation";

export function RefreshRetryButton({ label = "Retry" }: { label?: string }) {
  const router = useRouter();
  return (
    <button type="button" className="route-retry-button" onClick={() => router.refresh()}>
      {label}
    </button>
  );
}

export function RouteErrorState({ retry, title = "This page could not be loaded." }: {
  retry: () => void;
  title?: string;
}) {
  return (
    <main className="route-error-screen">
      <section className="route-error-card" role="alert">
        <p className="route-error-eyebrow">VAM</p>
        <h1>{title}</h1>
        <p>Check your connection and try again. Your existing data has not been changed.</p>
        <button type="button" className="route-retry-button" onClick={retry}>Retry</button>
      </section>
    </main>
  );
}
