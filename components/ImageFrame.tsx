"use client";

import Image from "next/image";
import type { SyntheticEvent } from "react";
import {
  DEFAULT_FRAME_BACKGROUND,
  getCropImageStyle,
  type ProjectImageFrame
} from "@/lib/image-framing";

type Props = {
  src: string;
  alt: string;
  frame?: ProjectImageFrame | null;
  fallbackObjectPosition?: "center" | "top" | "bottom";
  className?: string;
  imageClassName?: string;
  sizes?: string;
  preload?: boolean;
  onError?: () => void;
  onDimensionsLoad?: (width: number, height: number) => void;
};

export function ImageFrame({
  src,
  alt,
  frame,
  fallbackObjectPosition = "center",
  className = "relative block h-full w-full overflow-hidden",
  imageClassName,
  sizes = "100vw",
  preload = false,
  onError,
  onDimensionsLoad
}: Props) {
  const cropStyle = frame ? getCropImageStyle(frame) : undefined;
  const imageProps = {
    src,
    alt,
    sizes,
    quality: 75,
    preload,
    unoptimized: src.startsWith("blob:"),
    onError,
    onLoad: (event: SyntheticEvent<HTMLImageElement>) => {
      onDimensionsLoad?.(
        event.currentTarget.naturalWidth,
        event.currentTarget.naturalHeight
      );
    }
  };

  return (
    <span
      className={className}
      style={{
        aspectRatio: frame ? String(frame.aspectRatio) : undefined,
        backgroundColor: frame?.backgroundColor ?? DEFAULT_FRAME_BACKGROUND
      }}
    >
      {frame?.zoom !== undefined && frame.zoom < 1 && frame.backgroundMode === "blur" && (
        <Image
          src={src}
          alt=""
          fill
          sizes={sizes}
          quality={75}
          unoptimized={src.startsWith("blob:")}
          className="absolute inset-0 h-full w-full scale-110 object-cover blur-[24px]"
          aria-hidden="true"
        />
      )}
      {cropStyle && frame ? (
        <Image
          {...imageProps}
          width={frame.sourceWidth}
          height={frame.sourceHeight}
          className={imageClassName}
          style={cropStyle}
        />
      ) : (
        <Image
          {...imageProps}
          fill
          className={`object-cover ${imageClassName ?? ""}`}
          style={{ objectPosition: `${fallbackObjectPosition} center` }}
        />
      )}
    </span>
  );
}
