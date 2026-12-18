"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/app/admin/actions";

const links = [
  ["Dashboard", "/admin", "grid"],
  ["Projects", "/admin/projects", "layers"],
  ["Services", "/admin/services", "briefcase"],
  ["Inquiries", "/admin/inquiries", "mail"],
  ["Media Library", "/admin/media", "image"],
  ["Settings", "/admin/settings", "settings"]
] as const;

function NavIcon({ name }: { name: (typeof links)[number][2] }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, "aria-hidden": true as const };
  if (name === "grid") return <svg {...common}><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>;
  if (name === "layers") return <svg {...common}><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></svg>;
  if (name === "briefcase") return <svg {...common}><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5h8v2M3 12h18"/></svg>;
  if (name === "mail") return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>;
  if (name === "image") return <svg {...common}><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/></svg>;
  return <svg {...common}><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.4 1a7 7 0 0 0-1.7-1L14.5 3h-4l-.4 3.1a7 7 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.5a7 7 0 0 0 0 2l-2 1.5 2 3.4 2.4-1a7 7 0 0 0 1.7 1l.4 3.1h4l.4-3.1a7 7 0 0 0 1.7-1l2.4 1 2-3.4-2-1.5a7 7 0 0 0 .1-1Z"/></svg>;
}

function Nav({ pathname }: { pathname: string }) {
  return (
    <nav className="admin-nav" aria-label="Admin navigation">
      {links.map(([label, href]) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link key={href} href={href} className={`admin-nav-link${active ? " active" : ""}`} aria-current={active ? "page" : undefined}>
            <NavIcon name={links.find((item) => item[1] === href)?.[2] ?? "grid"} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-brand" aria-label="VAM admin dashboard">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/vam-full-logo.png" alt="VAM" />
          <small>Multimedia Design &amp;<br />Execution Studio</small>
        </Link>
        <Nav pathname={pathname} />
        <form action={signOut}>
          <button type="submit" className="admin-sidebar-signout">Sign out</button>
        </form>
      </aside>

      <div className="admin-mobile-bar">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/vam-full-logo.png" alt="VAM" />
        <button type="button" className="admin-mobile-menu" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="admin-mobile-drawer">Menu</button>
      </div>
      <div id="admin-mobile-drawer" className={`admin-mobile-drawer${open ? " open" : ""}`}>
        <Nav pathname={pathname} />
      </div>
    </>
  );
}
