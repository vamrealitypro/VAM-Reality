"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOut } from "@/app/admin/actions";

const links = [
  ["Dashboard", "/admin", "grid"],
  ["Projects", "/admin/projects", "layers"],
  ["Services", "/admin/services", "briefcase"],
  ["Inquiries", "/admin/inquiries", "mail"],
  ["Media Library", "/admin/media", "image"],
  ["Users", "/admin/users", "users"],
  ["Settings", "/admin/settings", "settings"]
] as const;

function NavIcon({ name }: { name: (typeof links)[number][2] }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, "aria-hidden": true as const };
  if (name === "grid") return <svg {...common}><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>;
  if (name === "layers") return <svg {...common}><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></svg>;
  if (name === "briefcase") return <svg {...common}><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5h8v2M3 12h18"/></svg>;
  if (name === "mail") return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>;
  if (name === "image") return <svg {...common}><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/></svg>;
  if (name === "users") return <svg {...common}><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 5a4 4 0 0 1 0 7M17 14a6 6 0 0 1 5 7"/></svg>;
  return <svg {...common}><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.4 1a7 7 0 0 0-1.7-1L14.5 3h-4l-.4 3.1a7 7 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.5a7 7 0 0 0 0 2l-2 1.5 2 3.4 2.4-1a7 7 0 0 0 1.7 1l.4 3.1h4l.4-3.1a7 7 0 0 0 1.7-1l2.4 1 2-3.4-2-1.5a7 7 0 0 0 .1-1Z"/></svg>;
}

function Nav({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="admin-nav" aria-label="Admin navigation">
      {links.map(([label, href]) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link key={href} href={href} onClick={onNavigate} className={`admin-nav-link${active ? " active" : ""}`} aria-current={active ? "page" : undefined}>
            <NavIcon name={links.find((item) => item[1] === href)?.[2] ?? "grid"} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

type AdminSidebarProps = {
  displayName: string;
  email: string;
  inquiryCount: number;
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "AD";
}

function NotificationLink({ count }: { count: number }) {
  return (
    <Link href="/admin/inquiries" className="admin-notification-link" aria-label={count > 0 ? `${count} new inquiries` : "Inquiries"}>
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
      </svg>
      {count > 0 && <span className="admin-notification-count">{count > 99 ? "99+" : count}</span>}
    </Link>
  );
}

export function AdminSidebar({ displayName, email, inquiryCount }: AdminSidebarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const trapTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = Array.from(drawerRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      ));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("keydown", trapTab);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("keydown", trapTab);
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  function closeMenu() {
    setOpen(false);
    menuButtonRef.current?.focus();
  }

  return (
    <>
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-brand" aria-label="VAM admin dashboard">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/vam-logo-white.svg" alt="VAM" />
        </Link>
        <Nav pathname={pathname} />
        <form action={signOut} className="admin-sidebar-signout-form">
          <button type="submit" className="admin-sidebar-signout">Sign out</button>
        </form>
      </aside>

      <div className={`admin-mobile-bar${open ? " menu-open" : ""}`}>
        <button ref={menuButtonRef} type="button" className="admin-mobile-menu" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="admin-mobile-drawer" aria-label={open ? "Close admin menu" : "Open admin menu"}>
          {open ? <span aria-hidden="true">×</span> : (
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
        <Link href="/admin" className="admin-mobile-brand" aria-label="VAM admin dashboard">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/vam-logo-black.svg" alt="VAM" />
        </Link>
        <div className="admin-mobile-account">
          <NotificationLink count={inquiryCount} />
          <span className="admin-avatar" aria-label={`Signed in as ${displayName}`} title={email}>{initials(displayName)}</span>
        </div>
        <div ref={drawerRef} id="admin-mobile-drawer" className={`admin-mobile-drawer${open ? " open" : ""}`} role="dialog" aria-modal={open || undefined} aria-label="Admin menu" aria-hidden={!open}>
          <div className="admin-mobile-drawer-heading">
            <span>Workspace</span>
            <button ref={closeButtonRef} type="button" onClick={closeMenu} aria-label="Close admin menu">×</button>
          </div>
          <div className="admin-mobile-drawer-account">
            <span className="admin-mobile-avatar">{initials(displayName)}</span>
            <span><strong>{displayName}</strong><small>{email}</small></span>
          </div>
          <Nav pathname={pathname} onNavigate={() => setOpen(false)} />
          <form action={signOut} className="admin-mobile-signout-form">
            <button type="submit" className="admin-sidebar-signout">Sign out</button>
          </form>
        </div>
      </div>
      {open && <button type="button" className="admin-mobile-backdrop" aria-label="Close menu" onClick={closeMenu} />}
    </>
  );
}
