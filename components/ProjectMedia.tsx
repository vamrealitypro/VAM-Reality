"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ImageFrame } from "@/components/ImageFrame";
import type { ProjectImageFrame, ProjectImageFrames } from "@/lib/image-framing";

type ProjectMediaProps = {
  projectTitle: string;
  coverUrl: string;
  galleryUrls: string[];
  imageFrames?: ProjectImageFrames | null;
  overview: ReactNode;
};

type ProjectImage = {
  src: string;
  alt: string;
  galleryIndex: number | null;
  frame: ProjectImageFrame | null;
};

export function ProjectMedia({
  projectTitle,
  coverUrl,
  galleryUrls,
  imageFrames,
  overview
}: ProjectMediaProps) {
  const images = useMemo<ProjectImage[]>(() => [
    ...(coverUrl ? [{
      src: coverUrl,
      alt: `${projectTitle} project cover`,
      galleryIndex: null,
      frame: imageFrames?.cover ?? null
    }] : []),
    ...galleryUrls
      .map((url, index) => ({
        src: url,
        alt: `${projectTitle} gallery image ${index + 1}`,
        galleryIndex: index,
        frame: imageFrames?.gallery?.[index] ?? null
      }))
      .filter((image) => Boolean(image.src?.trim()))
  ], [coverUrl, galleryUrls, imageFrames, projectTitle]);
  const coverFrame = imageFrames?.cover;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Set<number>>(() => new Set());
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const hasOpenViewer = activeIndex !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!hasOpenViewer || !dialog) return;

    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    dialog.showModal();
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setActiveIndex(null);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setActiveIndex((current) =>
          current === null ? current : (current + 1) % images.length
        );
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setActiveIndex((current) =>
          current === null ? current : (current - 1 + images.length) % images.length
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (dialog.open) dialog.close();
      previousFocus?.focus();
    };
  }, [hasOpenViewer, images.length]);

  function markImageFailed(index: number) {
    setFailedImages((current) => new Set(current).add(index));
  }

  function closeViewer() {
    setActiveIndex(null);
  }

  const visibleGalleryImages = images
    .map((image, index) => ({ image, index }))
    .filter(({ image, index }) => image.galleryIndex !== null && !failedImages.has(index));
  const galleryGridClassName = visibleGalleryImages.length === 1
    ? "grid-cols-1 justify-items-center"
    : visibleGalleryImages.length === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
  const galleryImageClassName = visibleGalleryImages.length === 1
    ? "w-full sm:w-4/5 lg:w-2/3"
    : "w-full";

  return (
    <>
      <div className="grid items-start gap-5 lg:items-stretch lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <figure
          className={`site-card relative m-0 w-full min-w-0 overflow-hidden rounded-[15px] border border-border bg-white shadow-[0_4px_18px_rgba(11,19,32,0.06)] ${coverFrame ? "" : "min-h-[230px] [aspect-ratio:16/10] lg:min-h-0 lg:[aspect-ratio:2.8/1]"}`}
          style={coverFrame ? { aspectRatio: String(coverFrame.aspectRatio) } : undefined}
        >
          {coverUrl && !failedImages.has(0) ? (
            <button
              type="button"
              className="absolute inset-0 block h-full w-full cursor-zoom-in text-left focus-visible:z-10"
              onClick={() => setActiveIndex(0)}
              aria-label={`View ${projectTitle} cover image`}
            >
              <ImageFrame
                src={coverUrl}
                alt={`${projectTitle} project cover`}
                frame={imageFrames?.cover}
                fallbackObjectPosition="top"
                className="absolute inset-0"
                sizes="(max-width: 1023px) 100vw, 66vw"
                preload
                onError={() => markImageFailed(0)}
              />
            </button>
          ) : (
            <div className="grid h-full min-h-[230px] place-items-center bg-[#e8eef5] px-6 text-center text-sm text-secondary">
              {coverUrl ? "Project cover image unavailable." : "No project cover image provided."}
            </div>
          )}
        </figure>
        {overview}
      </div>

      {visibleGalleryImages.length > 0 && (
        <section className="site-card mt-5 rounded-[15px] border border-border bg-white p-4 shadow-[0_4px_18px_rgba(11,19,32,0.06)] sm:p-6 md:p-7 lg:p-5">
          <h2 className="mb-5 flex items-center gap-3 text-[22px] font-semibold tracking-[-0.025em] text-navy">
            <span aria-hidden="true" className="h-7 w-[3px] rounded-full bg-blue" />
            Project Gallery
          </h2>
          <div className={`grid gap-4 ${galleryGridClassName}`}>
            {visibleGalleryImages.map(({ image, index: imageIndex }) => {
              const galleryIndex = image.galleryIndex ?? 0;
              const frame = image.frame;
              return (
                <button
                  key={`${image.src}-${imageIndex}`}
                  type="button"
                  className={`relative block ${galleryImageClassName} overflow-hidden rounded-[10px] bg-[#e8eef5] text-left focus-visible:outline-offset-4 ${frame ? "" : "aspect-[16/10] lg:h-[215px] lg:aspect-auto"}`}
                  style={frame ? { aspectRatio: String(frame.aspectRatio) } : undefined}
                  onClick={() => setActiveIndex(imageIndex)}
                  aria-label={`View ${image.alt}`}
                >
                  <ImageFrame
                    src={image.src}
                    alt={image.alt}
                    frame={frame}
                    fallbackObjectPosition={galleryIndex === 0 ? "bottom" : "center"}
                    className="absolute inset-0"
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                    onError={() => markImageFailed(imageIndex)}
                  />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {hasOpenViewer && activeIndex !== null && images[activeIndex] && (
        <dialog
          ref={dialogRef}
          className="m-auto max-h-[100dvh] w-full max-w-[1280px] border-0 bg-transparent p-4 text-white backdrop:bg-black/90 sm:p-8"
          aria-label="Project image viewer"
          onCancel={(event) => {
            event.preventDefault();
            closeViewer();
          }}
          onClick={(event) => {
            if (event.target === dialogRef.current) closeViewer();
          }}
        >
          <div className="relative mx-auto flex h-[min(84dvh,900px)] w-full max-w-[1120px] flex-col items-center justify-center">
            <button
              ref={closeButtonRef}
              type="button"
              className="absolute right-0 top-0 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-2xl text-white transition hover:bg-white/25 focus-visible:outline-white"
              onClick={closeViewer}
              aria-label="Close image viewer"
            >
              ×
            </button>
            {failedImages.has(activeIndex) ? (
              <p role="status" className="rounded-lg bg-white/10 px-5 py-3 text-center">
                This project image could not be loaded.
              </p>
            ) : (
              <div className="relative h-full w-full">
                <Image
                  src={images[activeIndex].src}
                  alt={images[activeIndex].alt}
                  fill
                  unoptimized
                  sizes="100vw"
                  className="object-contain"
                  onError={() => markImageFailed(activeIndex)}
                />
              </div>
            )}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  className="absolute left-0 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-2xl text-white transition hover:bg-white/25 focus-visible:outline-white"
                  onClick={() => setActiveIndex((activeIndex - 1 + images.length) % images.length)}
                  aria-label="Previous project image"
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="absolute right-0 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-2xl text-white transition hover:bg-white/25 focus-visible:outline-white"
                  onClick={() => setActiveIndex((activeIndex + 1) % images.length)}
                  aria-label="Next project image"
                >
                  ›
                </button>
                <p className="absolute bottom-0 rounded-full bg-black/50 px-3 py-1 text-sm">
                  {activeIndex + 1} / {images.length}
                </p>
              </>
            )}
          </div>
        </dialog>
      )}
    </>
  );
}
