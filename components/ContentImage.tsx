"use client";

import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ImageFrame } from "@/components/ImageFrame";
import {
  createProjectImageFrame,
  getFrameCenter,
  type ProjectImageFrame
} from "@/lib/image-framing";

type Props = {
  src?: string | null;
  alt: string;
  frame?: ProjectImageFrame | null;
  className: string;
  sizes?: string;
  loading?: "eager" | "lazy";
  style?: CSSProperties;
};

export function ContentImage({
  src,
  alt,
  frame,
  className,
  sizes = "100vw",
  loading,
  style
}: Props) {
  const imageRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const element = imageRef.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      setDimensions({
        width: entry.contentRect.width,
        height: entry.contentRect.height
      });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const renderedFrame = useMemo(() => {
    if (!frame || dimensions.width < 1 || dimensions.height < 1) return frame;
    const aspectRatio = Math.min(4, Math.max(0.3, dimensions.width / dimensions.height));
    return createProjectImageFrame(
      frame.sourceWidth,
      frame.sourceHeight,
      aspectRatio,
      frame.zoom,
      getFrameCenter(frame),
      frame.backgroundMode,
      frame.backgroundColor
    );
  }, [dimensions.height, dimensions.width, frame]);

  return (
    <div
      ref={imageRef}
      className={`relative overflow-hidden ${className}`}
      style={frame ? { ...style, backgroundImage: "none" } : { ...style, backgroundImage: src ? `url(${src})` : undefined }}
      role={src ? "img" : undefined}
      aria-label={src ? alt : undefined}
    >
      {src && frame && (
        <ImageFrame
          src={src}
          alt=""
          frame={renderedFrame}
          className="absolute inset-0"
          sizes={sizes}
          loading={loading}
        />
      )}
    </div>
  );
}
