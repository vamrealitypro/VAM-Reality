import Link from "next/link";
import { getSiteSettings } from "@/lib/site-settings";

export async function Footer() {
  const settings = await getSiteSettings();
  return (
    <footer className="border-t border-border bg-white">
      <div className="container flex flex-col gap-5 py-10 md:flex-row md:items-center md:justify-between">
        <Link href="/" className="flex h-10 items-center" aria-label="VAM home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/vam-logo-black.svg" alt="VAM" className="h-8 w-auto" />
        </Link>
        {settings.footer_text && <p className="text-sm text-secondary">{settings.footer_text}</p>}
        <Link href="/contact" className="text-sm font-semibold text-blue">
          Start a project →
        </Link>
      </div>
    </footer>
  );
}
