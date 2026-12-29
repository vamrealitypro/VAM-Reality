import type { Metadata } from "next";

export const siteUrl = "https://www.vamreality.pro";
export const organizationId = `${siteUrl}/#organization`;
export const websiteId = `${siteUrl}/#website`;
export const socialImagePath = "/assets/vam-full-logo.png";

export const organizationJsonLd = {
  "@type": "Organization",
  "@id": organizationId,
  name: "VAM Reality",
  url: siteUrl,
  logo: {
    "@type": "ImageObject",
    url: `${siteUrl}${socialImagePath}`,
    width: 1784,
    height: 674
  },
  description:
    "VAM Reality is a multimedia design and execution studio bringing creative ideas to life through design and technology.",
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
  name: "VAM Reality",
  description:
    "VAM Reality creates immersive digital experiences through creative design, live event production, projection mapping and multimedia technology.",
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
  imageAlt = "VAM Reality multimedia design and production studio"
}: PageMetadataOptions): Metadata {
  return {
    title: {
      absolute: title
    },
    description,
    robots: {
      index: true,
      follow: true
    },
    alternates: {
      canonical: path
    },
    openGraph: {
      type: "website",
      url: path,
      siteName: "VAM Reality",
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

export function createProjectSeoTitle(projectName: string): string {
  const normalizedName = projectName.replace(/[–—]/g, " ").replace(/\s+/g, " ").trim();
  return `${normalizedName} | VAM Reality`;
}

export function toSearchDescription(description: string, maxLength = 160): string {
  const normalized = description.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;

  const clipped = normalized.slice(0, maxLength);
  const lastSentenceEnd = Math.max(
    clipped.lastIndexOf("."),
    clipped.lastIndexOf("!"),
    clipped.lastIndexOf("?")
  );
  return lastSentenceEnd > 0 ? clipped.slice(0, lastSentenceEnd + 1).trim() : normalized;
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
