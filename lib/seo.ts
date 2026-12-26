import type { Metadata } from "next";

export const siteUrl = "https://www.vamreality.pro";
export const organizationId = `${siteUrl}/#organization`;
export const websiteId = `${siteUrl}/#website`;
export const socialImagePath = "/assets/vam-full-logo.png";

export const organizationJsonLd = {
  "@type": "Organization",
  "@id": organizationId,
  name: "VAM",
  url: siteUrl,
  logo: {
    "@type": "ImageObject",
    url: `${siteUrl}${socialImagePath}`,
    width: 1784,
    height: 674
  },
  description:
    "VAM is a multimedia design and execution studio specializing in creative multimedia and technical production.",
  knowsAbout: [
    "Immersive digital experiences",
    "Multimedia design",
    "Concert production",
    "Projection mapping",
    "Content production",
    "Architectural visuals",
    "Technical production"
  ]
};

export const websiteJsonLd = {
  "@type": "WebSite",
  "@id": websiteId,
  url: siteUrl,
  name: "VAM",
  description:
    "VAM creates immersive digital experiences, concerts, projection mapping, content production and technical production.",
  publisher: {
    "@id": organizationId
  },
  inLanguage: "en"
};

type PageMetadataOptions = {
  title: string;
  description: string;
  path: string;
  imageUrl?: string;
  imageAlt?: string;
};

export function createPageMetadata({
  title,
  description,
  path,
  imageUrl = socialImagePath,
  imageAlt = "VAM — Multimedia Design & Execution Studio"
}: PageMetadataOptions): Metadata {
  return {
    title: {
      absolute: title
    },
    description,
    alternates: {
      canonical: path
    },
    openGraph: {
      type: "website",
      url: path,
      siteName: "VAM",
      title,
      description,
      images: [
        {
          url: imageUrl,
          alt: imageAlt
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl]
    }
  };
}

export function withBrandTitle(title: string): string {
  const normalized = title
    .trim()
    .replace(/\s*(?:\||—|-)\s*VAM\s*$/i, "")
    .trim();
  return `${normalized} — VAM`;
}

export function toSearchDescription(description: string, maxLength = 160): string {
  const normalized = description.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;

  const clipped = normalized.slice(0, maxLength - 1);
  const lastSpace = clipped.lastIndexOf(" ");
  return `${clipped.slice(0, lastSpace > 0 ? lastSpace : clipped.length)}…`;
}

export function normalizeConfiguredHref(href: string, fallbackHref: string): string {
  const value = href.trim() || fallbackHref;

  try {
    const url = new URL(value);
    if (
      url.hostname === "vamreality.vercel.app" ||
      url.hostname === "vamreality.pro" ||
      url.hostname === "www.vamreality.pro"
    ) {
      return `${url.pathname}${url.search}${url.hash}`;
    }
  } catch {
    return value;
  }

  return value;
}

export function createWebPageJsonLd({
  path,
  name,
  description
}: {
  path: string;
  name: string;
  description: string;
}) {
  const url = path === "/" ? siteUrl : `${siteUrl}${path}`;
  return {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    isPartOf: {
      "@id": websiteId
    },
    about: {
      "@id": organizationId
    },
    inLanguage: "en"
  };
}

export function createBreadcrumbListJsonLd(
  items: Array<{ name: string; path: string }>
) {
  const lastPath = items.at(-1)?.path ?? "/";
  const idUrl = lastPath === "/" ? siteUrl : `${siteUrl}${lastPath}`;
  return {
    "@type": "BreadcrumbList",
    "@id": `${idUrl}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path === "/" ? siteUrl : `${siteUrl}${item.path}`
    }))
  };
}
