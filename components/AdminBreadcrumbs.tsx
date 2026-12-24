"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Crumb = {
  label: string;
  href: string;
};

function getCrumbs(pathname: string): Crumb[] {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 1) return [{ label: "Dashboard", href: "/admin" }];

  const section = segments[1];
  const sectionLabels: Record<string, string> = {
    projects: "Projects",
    services: "Services",
    inquiries: "Inquiries",
    media: "Media Library",
    settings: "Settings"
  };
  const sectionLabel = sectionLabels[section] ?? "Dashboard";
  const sectionHref = `/admin/${section}`;

  if (section === "projects" && segments[2] === "new") {
    return [
      { label: sectionLabel, href: sectionHref },
      { label: "New Project", href: pathname }
    ];
  }

  if (section === "projects" && segments[2]) {
    return [
      { label: sectionLabel, href: sectionHref },
      { label: "Edit Project", href: pathname }
    ];
  }

  return [{ label: sectionLabel, href: sectionHref }];
}

export function AdminBreadcrumbs() {
  const pathname = usePathname();
  const crumbs = getCrumbs(pathname);

  return (
    <nav className="admin-breadcrumbs" aria-label="Breadcrumb">
      <ol>
        <li><Link href="/admin">Admin</Link></li>
        {crumbs.map((crumb, index) => (
          <li key={`${crumb.href}-${crumb.label}`}>
            <span aria-hidden="true">/</span>
            {index === crumbs.length - 1
              ? <span aria-current="page">{crumb.label}</span>
              : <Link href={crumb.href}>{crumb.label}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
