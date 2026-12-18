"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" }
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header sticky top-[9px] z-50 mx-auto mt-[9px] h-[59px] rounded-[15px] border border-border bg-white shadow-[0_8px_24px_rgba(11,19,32,0.12)]">
      <div className="flex h-full items-center px-[36px]">
        <Link href="/" className="flex h-full items-center" aria-label="VAM home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/vam-full-logo.png"
            alt="VAM"
            className="h-[41.4px] w-auto"
          />
        </Link>
        <button
          className="ml-auto grid h-10 w-10 place-items-center rounded-full border border-border bg-white md:hidden"
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="text-xl">☰</span>
        </button>
        <nav
          aria-label="Main navigation"
          className={`${open ? "flex" : "hidden"} absolute left-0 right-0 top-[68px] flex-col gap-2 border-b border-border bg-white p-4 md:absolute md:left-1/2 md:right-auto md:top-auto md:flex md:-translate-x-1/2 md:flex-row md:gap-12 md:border-0 md:bg-transparent md:p-0`}
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={
                pathname === link.href || pathname.startsWith(`${link.href}/`) ? "page" : undefined
              }
              className={
                pathname === link.href || pathname.startsWith(`${link.href}/`)
                  ? "relative px-0 py-2 text-[18px] font-medium text-blue after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:bg-blue"
                  : "px-0 py-2 text-[18px] font-medium text-navy transition hover:text-blue"
              }
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
