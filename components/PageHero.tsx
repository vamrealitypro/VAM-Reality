import Link from "next/link";
import { ContentImage } from "@/components/ContentImage";
import type { ProjectImageFrame } from "@/lib/image-framing";
import { normalizeConfiguredHref } from "@/lib/seo";

type Props = {
  id: string;
  eyebrow: string;
  fallbackEyebrow: string;
  title: string;
  fallbackTitle: readonly [string, string];
  description: string;
  fallbackDescription: string;
  buttonText: string;
  fallbackButtonText: string;
  buttonHref: string;
  fallbackButtonHref: string;
  image?: string | null;
  imageAlt: string;
  imageFrame?: ProjectImageFrame | null;
  sizes?: string;
};

function getTitleLines(title: string, fallbackTitle: readonly [string, string]) {
  const normalizedTitle = title.trim().replace(/\s+/g, " ");
  if (!normalizedTitle) return fallbackTitle;
  if (normalizedTitle.toLowerCase() === fallbackTitle.join(" ").toLowerCase()) {
    return fallbackTitle;
  }

  const explicitLines = title
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (explicitLines.length > 1) {
    return [explicitLines[0], explicitLines.slice(1).join(" ")];
  }

  const words = normalizedTitle.split(" ");
  if (words.length < 2) return [normalizedTitle];

  const midpoint = Math.ceil(words.length / 2);
  return [words.slice(0, midpoint).join(" "), words.slice(midpoint).join(" ")];
}

export function PageHero({
  id,
  eyebrow,
  fallbackEyebrow,
  title,
  fallbackTitle,
  description,
  fallbackDescription,
  buttonText,
  fallbackButtonText,
  buttonHref,
  fallbackButtonHref,
  image,
  imageAlt,
  imageFrame,
  sizes = "(max-width: 767px) 100vw, 60vw"
}: Props) {
  const displayedEyebrow = eyebrow.trim() || fallbackEyebrow;
  const titleLines = getTitleLines(title, fallbackTitle);
  const accessibleTitle = title.trim().replace(/\s+/g, " ") || fallbackTitle.join(" ");
  const displayedDescription = description.trim() || fallbackDescription;
  const displayedButtonText = buttonText.trim() || fallbackButtonText;
  const displayedButtonHref = normalizeConfiguredHref(buttonHref, fallbackButtonHref);

  return (
    <section className="page-hero" aria-labelledby={`${id}-title`}>
      <div className="page-hero__copy">
        <p className="page-hero__eyebrow">
          <span className="page-hero__accent" aria-hidden="true" />
          {displayedEyebrow}
        </p>
        <h1 id={`${id}-title`} className="page-hero__title" aria-label={accessibleTitle}>
          {titleLines.map((line, index) => (
            <span className="page-hero__title-line" key={`${index}-${line}`}>
              {line}{index < titleLines.length - 1 ? " " : null}
            </span>
          ))}
        </h1>
        <p className="page-hero__description">{displayedDescription}</p>
        <Link className="page-hero__cta" href={displayedButtonHref}>
          <span>{displayedButtonText}</span>
          <svg className="page-hero__arrow" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      </div>
      <ContentImage
        src={image}
        alt={imageAlt}
        frame={imageFrame}
        className="page-hero__media"
        sizes={sizes}
        loading="eager"
      />
    </section>
  );
}
