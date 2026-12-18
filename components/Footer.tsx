import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="container flex flex-col gap-5 py-10 md:flex-row md:items-center md:justify-between">
        <Link href="/" className="flex h-10 items-center" aria-label="VAM home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/vam-full-logo.png" alt="VAM" className="h-8 w-auto" />
        </Link>
        <p className="text-sm text-secondary">
          Multimedia Design &amp; Execution Studio
        </p>
        <Link href="/contact" className="text-sm font-semibold text-blue">
          Start a project →
        </Link>
      </div>
    </footer>
  );
}
