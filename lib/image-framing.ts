export type NormalizedImageCrop = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type FrameBackgroundMode = "blur" | "solid";

export type ProjectImageFrame = {
  version: 2;
  aspectRatio: number;
  zoom: number;
  sourceWidth: number;
  sourceHeight: number;
  position: FrameCenter;
  backgroundMode: FrameBackgroundMode;
  backgroundColor: string;
  crop: NormalizedImageCrop;
};

export type ProjectImageFrames = {
  version: 2;
  cover: ProjectImageFrame | null;
  gallery: Array<ProjectImageFrame | null>;
};

export type ProjectImageFrameMap = Record<string, ProjectImageFrame | null>;

type LegacyProjectImageFrame = Omit<
  ProjectImageFrame,
  "version" | "position" | "backgroundMode" | "backgroundColor"
> & {
  version: 1;
  position?: FrameCenter;
  backgroundMode?: FrameBackgroundMode;
  backgroundColor?: string;
};

type PersistedProjectImageFrame = ProjectImageFrame | LegacyProjectImageFrame;

type PersistedProjectImageFrames = {
  version: 1 | 2;
  cover: PersistedProjectImageFrame | null;
  gallery: Array<PersistedProjectImageFrame | null>;
};

export type FrameCenter = {
  x: number;
  y: number;
};

export const MIN_IMAGE_ZOOM = 0.25;
export const MAX_IMAGE_ZOOM = 4;
export const PROJECT_CARD_ASPECT_RATIO = 16 / 9;
export const DEFAULT_FRAME_BACKGROUND = "#0b1320";
const MAX_IMAGE_DIMENSION = 100_000;
const MAX_IMAGE_PIXELS = 100_000_000;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function getBaseCrop(sourceWidth: number, sourceHeight: number, aspectRatio: number) {
  const sourceAspectRatio = sourceWidth / sourceHeight;
  if (sourceAspectRatio > aspectRatio) {
    return { width: aspectRatio / sourceAspectRatio, height: 1 };
  }
  return { width: 1, height: sourceAspectRatio / aspectRatio };
}

export function getFrameCenter(frame: ProjectImageFrame): FrameCenter {
  if ("position" in frame && frame.position) return frame.position;
  return {
    x: frame.crop.x + frame.crop.width / 2,
    y: frame.crop.y + frame.crop.height / 2
  };
}

export function getProjectImageFrameAtAspectRatio(
  frame: ProjectImageFrame,
  aspectRatio: number
): ProjectImageFrame {
  if (Math.abs(frame.aspectRatio - aspectRatio) < 0.0001) return frame;
  return createProjectImageFrame(
    frame.sourceWidth,
    frame.sourceHeight,
    aspectRatio,
    frame.zoom,
    getFrameCenter(frame),
    frame.backgroundMode,
    frame.backgroundColor
  );
}

export function createProjectImageFrame(
  sourceWidth: number,
  sourceHeight: number,
  aspectRatio: number,
  zoom: number,
  center: FrameCenter,
  backgroundMode: FrameBackgroundMode = "blur",
  backgroundColor = DEFAULT_FRAME_BACKGROUND
): ProjectImageFrame {
  if (
    !Number.isInteger(sourceWidth) ||
    !Number.isInteger(sourceHeight) ||
    sourceWidth < 1 ||
    sourceHeight < 1 ||
    sourceWidth > MAX_IMAGE_DIMENSION ||
    sourceHeight > MAX_IMAGE_DIMENSION ||
    sourceWidth * sourceHeight > MAX_IMAGE_PIXELS
  ) {
    throw new RangeError("The image dimensions are invalid or too large.");
  }
  if (!Number.isFinite(aspectRatio) || aspectRatio < 0.3 || aspectRatio > 4) {
    throw new RangeError("The image frame aspect ratio is invalid.");
  }
  if (!Number.isFinite(zoom) || zoom < MIN_IMAGE_ZOOM || zoom > MAX_IMAGE_ZOOM) {
    throw new RangeError("The image frame zoom is invalid.");
  }
  if (backgroundMode !== "blur" && backgroundMode !== "solid") {
    throw new RangeError("The image frame background mode is invalid.");
  }
  if (!/^#[0-9a-f]{6}$/i.test(backgroundColor)) {
    throw new RangeError("The image frame background color is invalid.");
  }

  const baseCrop = getBaseCrop(sourceWidth, sourceHeight, aspectRatio);
  const width = zoom < 1 ? baseCrop.width : baseCrop.width / zoom;
  const height = zoom < 1 ? baseCrop.height : baseCrop.height / zoom;
  const centerX = zoom < 1
    ? clamp(center.x, 0, 1)
    : clamp(center.x, width / 2, 1 - width / 2);
  const centerY = zoom < 1
    ? clamp(center.y, 0, 1)
    : clamp(center.y, height / 2, 1 - height / 2);
  const cropCenterX = clamp(centerX, width / 2, 1 - width / 2);
  const cropCenterY = clamp(centerY, height / 2, 1 - height / 2);

  return {
    version: 2,
    aspectRatio,
    zoom,
    sourceWidth,
    sourceHeight,
    position: { x: centerX, y: centerY },
    backgroundMode,
    backgroundColor,
    crop: {
      x: cropCenterX - width / 2,
      y: cropCenterY - height / 2,
      width,
      height
    }
  };
}

export function createDefaultProjectImageFrame(
  sourceWidth: number,
  sourceHeight: number,
  aspectRatio: number,
  objectPosition: "center" | "top" | "bottom" = "center"
) {
  const baseCrop = getBaseCrop(sourceWidth, sourceHeight, aspectRatio);
  const centerY = objectPosition === "top"
    ? baseCrop.height / 2
    : objectPosition === "bottom"
      ? 1 - baseCrop.height / 2
      : 0.5;
  return createProjectImageFrame(sourceWidth, sourceHeight, aspectRatio, 1, {
    x: 0.5,
    y: centerY
  });
}

export function getFrameCrop(frame: ProjectImageFrame): NormalizedImageCrop {
  const baseCrop = getBaseCrop(frame.sourceWidth, frame.sourceHeight, frame.aspectRatio);
  const width = baseCrop.width / frame.zoom;
  const height = baseCrop.height / frame.zoom;
  const center = getFrameCenter(frame);
  const centerX = frame.zoom < 1
    ? clamp(center.x, 0, 1)
    : clamp(center.x, width / 2, 1 - width / 2);
  const centerY = frame.zoom < 1
    ? clamp(center.y, 0, 1)
    : clamp(center.y, height / 2, 1 - height / 2);

  return {
    x: centerX - width / 2,
    y: centerY - height / 2,
    width,
    height
  };
}

export function getCropImageStyle(
  frame: ProjectImageFrame
) {
  const crop = getFrameCrop(frame);
  return {
    position: "absolute" as const,
    left: `${(-crop.x / crop.width) * 100}%`,
    top: `${(-crop.y / crop.height) * 100}%`,
    right: "auto",
    bottom: "auto",
    width: `${100 / crop.width}%`,
    height: `${100 / crop.height}%`,
    maxWidth: "none"
  };
}

export function isProjectImageFrame(value: unknown): value is PersistedProjectImageFrame {
  if (!value || typeof value !== "object") return false;
  const frame = value as Omit<Partial<ProjectImageFrame>, "version"> & {
    version?: number;
    backgroundMode?: unknown;
    backgroundColor?: unknown;
  };
  const crop = frame.crop;

  if (
    (frame.version !== 1 && frame.version !== 2) ||
    !Number.isInteger(frame.sourceWidth) ||
    !Number.isInteger(frame.sourceHeight) ||
    typeof frame.aspectRatio !== "number" ||
    typeof frame.zoom !== "number" ||
    !crop ||
    typeof crop.x !== "number" ||
    typeof crop.y !== "number" ||
    typeof crop.width !== "number" ||
    typeof crop.height !== "number"
  ) {
    return false;
  }

  const dimensionsValid =
    frame.sourceWidth! > 0 &&
    frame.sourceHeight! > 0 &&
    frame.sourceWidth! <= MAX_IMAGE_DIMENSION &&
    frame.sourceHeight! <= MAX_IMAGE_DIMENSION &&
    frame.sourceWidth! * frame.sourceHeight! <= MAX_IMAGE_PIXELS;
  const cropValid =
    [crop.x, crop.y, crop.width, crop.height].every(Number.isFinite) &&
    crop.x >= 0 &&
    crop.y >= 0 &&
    crop.width > 0 &&
    crop.height > 0 &&
    crop.x + crop.width <= 1.00001 &&
    crop.y + crop.height <= 1.00001;
  const frameValid =
    frame.aspectRatio >= 0.3 &&
    frame.aspectRatio <= 4 &&
    frame.zoom >= (frame.version === 1 ? 1 : MIN_IMAGE_ZOOM) &&
    frame.zoom <= MAX_IMAGE_ZOOM;
  const cropAspectRatio =
    frame.sourceWidth! / frame.sourceHeight! * crop.width / crop.height;
  const expectedCrop = getBaseCrop(
    frame.sourceWidth!,
    frame.sourceHeight!,
    frame.aspectRatio
  );
  const cropScale = frame.version === 2 && frame.zoom < 1 ? 1 : 1 / frame.zoom;
  const cropSizeValid =
    Math.abs(crop.width - expectedCrop.width * cropScale) < 0.0001 &&
    Math.abs(crop.height - expectedCrop.height * cropScale) < 0.0001;
  const positionValid = frame.version === 1
    ? frame.position === undefined
      || (Number.isFinite(frame.position.x) && frame.position.x >= 0 && frame.position.x <= 1
        && Number.isFinite(frame.position.y) && frame.position.y >= 0 && frame.position.y <= 1)
    : Boolean(
        frame.position &&
        Number.isFinite(frame.position.x) &&
        frame.position.x >= 0 &&
        frame.position.x <= 1 &&
        Number.isFinite(frame.position.y) &&
        frame.position.y >= 0 &&
        frame.position.y <= 1 &&
        (frame.backgroundMode === "blur" || frame.backgroundMode === "solid") &&
        typeof frame.backgroundColor === "string" &&
        /^#[0-9a-f]{6}$/i.test(frame.backgroundColor)
      );

  return (
    dimensionsValid &&
    cropValid &&
    frameValid &&
    cropSizeValid &&
    positionValid &&
    Number.isFinite(cropAspectRatio) &&
    Math.abs(cropAspectRatio - frame.aspectRatio) <= Math.max(0.02, frame.aspectRatio * 0.02)
  );
}

function normalizeProjectImageFrame(frame: PersistedProjectImageFrame): ProjectImageFrame {
  const center = frame.position ?? {
    x: frame.crop.x + frame.crop.width / 2,
    y: frame.crop.y + frame.crop.height / 2
  };
  return {
    ...frame,
    version: 2,
    position: center,
    backgroundMode: frame.backgroundMode ?? "blur",
    backgroundColor: frame.backgroundColor ?? DEFAULT_FRAME_BACKGROUND,
    crop: frame.crop
  };
}

export function parseProjectImageFrame(value: unknown): ProjectImageFrame | null {
  return isProjectImageFrame(value) ? normalizeProjectImageFrame(value) : null;
}

export function parseProjectImageFrameMap(value: unknown): ProjectImageFrameMap | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const entries = Object.entries(value);
  if (entries.some(([, frame]) => frame !== null && !isProjectImageFrame(frame))) return null;
  return Object.fromEntries(entries.map(([key, frame]) => [
    key,
    frame === null ? null : normalizeProjectImageFrame(frame)
  ]));
}

export function parseProjectImageFrames(value: unknown, galleryCount: number): ProjectImageFrames | null {
  if (!value || typeof value !== "object" || !Number.isInteger(galleryCount) || galleryCount < 0) {
    return null;
  }
  const frames = value as Partial<PersistedProjectImageFrames>;
  if (
    (frames.version !== 1 && frames.version !== 2) ||
    !(frames.cover === null || isProjectImageFrame(frames.cover)) ||
    !Array.isArray(frames.gallery) ||
    frames.gallery.length !== galleryCount ||
    !frames.gallery.every((frame) => frame === null || isProjectImageFrame(frame))
  ) {
    return null;
  }

  return {
    version: 2,
    cover: frames.cover ? normalizeProjectImageFrame(frames.cover) : null,
    gallery: frames.gallery.map((frame) => frame ? normalizeProjectImageFrame(frame) : null)
  };
}

export function emptyProjectImageFrames(galleryCount: number): ProjectImageFrames {
  return {
    version: 2,
    cover: null,
    gallery: Array.from({ length: Math.max(0, galleryCount) }, () => null)
  };
}
