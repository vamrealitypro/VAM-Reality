"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const links = [
  { href: "/", label: "Home", mobileOnly: true },
  { href: "/work", label: "Work", mobileOnly: false },
  { href: "/services", label: "Services", mobileOnly: false },
  { href: "/about", label: "About", mobileOnly: false },
  { href: "/contact", label: "Contact", mobileOnly: false }
];

export function Header({ navigationLabels }: { navigationLabels?: Record<string, string> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const labels = navigationLabels ?? {};
  const localizedLinks = links.map((link) => ({
    ...link,
    label: link.href === "/" ? link.label : labels[link.href.slice(1)] ?? link.label
  }));

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOnOutsideClick);
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const updateScrollState = () => setScrolled(window.scrollY > 8);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  return (
    <header
      ref={headerRef}
      className={`site-header sticky top-[9px] z-50 mx-auto mt-[9px]${scrolled ? " is-scrolled" : ""}`}
    >
      <div className="site-header-inner">
        <Link href="/" className="site-header-logo" aria-label="VAM home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/vam-logo-black.svg"
            alt="VAM"
            width={1302}
            height={609}
            className="site-header-logo-image"
          />
        </Link>
        <button
          className="site-header-toggle"
          type="button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="site-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          <span aria-hidden="true" className="text-xl">{open ? "×" : "☰"}</span>
        </button>
        <nav
          id="site-navigation"
          aria-label="Main navigation"
          className={`site-navigation${open ? " is-open" : ""}`}
        >
          {localizedLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={
                pathname === link.href || pathname.startsWith(`${link.href}/`) ? "page" : undefined
              }
              className={`site-navigation-link${
                pathname === link.href || pathname.startsWith(`${link.href}/`) ? " is-active" : ""
              }${link.mobileOnly ? " site-navigation-mobile-only" : ""}`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/contact#project-inquiry"
            className="site-navigation-mobile-cta"
            onClick={() => setOpen(false)}
          >
            <span>Start a Project</span>
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4 16 16 4M8 4h8v8" />
            </svg>
          </Link>
        </nav>
        <Link className="site-header-cta" href="/contact#project-inquiry">
          <span>Start a Project</span>
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M4 16 16 4M8 4h8v8" />
          </svg>
        </Link>
      </div>
    </header>
  );
}
