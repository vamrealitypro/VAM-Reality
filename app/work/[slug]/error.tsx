"use client";

import Link from "next/link";
import { Header } from "@/components/Header";

export default function ProjectError({
  error,
  retry
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <>
      <Header />
      <main className="container route-error-screen">
        <section className="route-error-card" role="alert">
          <p className="route-error-eyebrow">Project</p>
          <h1>Project details couldn&apos;t be loaded.</h1>
          <p>Check your connection and try again. No project data was changed.</p>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" className="route-retry-button" onClick={retry}>
              Retry
            </button>
            <Link href="/work" className="text-sm font-semibold text-blue">
              Back to Work
            </Link>
          </div>
          {error.digest && <p className="sr-only">Reference: {error.digest}</p>}
        </section>
      </main>
    </>
  );
}
