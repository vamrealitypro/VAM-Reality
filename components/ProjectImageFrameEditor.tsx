"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { ImageFrame } from "@/components/ImageFrame";
import {
  DEFAULT_FRAME_BACKGROUND,
  MAX_IMAGE_ZOOM,
  MIN_IMAGE_ZOOM,
  PROJECT_CARD_ASPECT_RATIO,
  createDefaultProjectImageFrame,
  createProjectImageFrame,
  getFrameCrop,
  type FrameBackgroundMode,
  getFrameCenter,
  type FrameCenter,
  type ProjectImageFrame
} from "@/lib/image-framing";

type Props = {
  sourceUrl?: string;
  file?: File;
  frame: ProjectImageFrame | null;
  imageKind: "cover" | "gallery" | "content";
  aspectRatio?: number;
  fallbackObjectPosition: "center" | "top" | "bottom";
  onSave: (frame: ProjectImageFrame) => void;
  onCancel: () => void;
  onDimensionsLoad?: (width: number, height: number) => void;
  persistImmediately?: boolean;
  saving?: boolean;
  error?: string;
};

const coverPresets = [
  { label: "Project detail — desktop", aspectRatio: 2.8 },
  { label: "Project detail — mobile", aspectRatio: 16 / 10 },
  { label: "Project cards — Home and Work", aspectRatio: PROJECT_CARD_ASPECT_RATIO },
  { label: "Legacy homepage featured card (5:3)", aspectRatio: 5 / 3 }
] as const;

const galleryPresets = [
  { label: "Project gallery", aspectRatio: 16 / 9 }
] as const;

type Preset = { label: string; aspectRatio: number };

function getInitialPreset(presets: readonly Preset[], frame: ProjectImageFrame | null) {
  if (!frame) return 0;
  const index = presets.findIndex((preset) =>
    Math.abs(preset.aspectRatio - frame.aspectRatio) < 0.02
  );
  return index < 0 ? 0 : index;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function ProjectImageFrameEditor({
  sourceUrl,
  file,
  frame: initialFrame,
  imageKind,
  aspectRatio = 16 / 9,
  fallbackObjectPosition,
  onSave,
  onCancel,
  onDimensionsLoad,
  persistImmediately = false,
  saving = false,
  error
}: Props) {
  const contentPresets: readonly Preset[] = [{ label: "Website placement", aspectRatio }];
  const availablePresets: readonly Preset[] = imageKind === "cover"
    ? coverPresets
    : imageKind === "gallery"
      ? galleryPresets
      : contentPresets;
  const presets: readonly Preset[] = initialFrame
    && !availablePresets.some((item) => Math.abs(item.aspectRatio - initialFrame.aspectRatio) < 0.0001)
    ? [{ label: "Saved frame", aspectRatio: initialFrame.aspectRatio }, ...availablePresets]
    : availablePresets;
  const [presetIndex, setPresetIndex] = useState(() => getInitialPreset(presets, initialFrame));
  const preset = presets[presetIndex];
  const [source, setSource] = useState(sourceUrl ?? "");
  const [dimensions, setDimensions] = useState(
    initialFrame
      ? { width: initialFrame.sourceWidth, height: initialFrame.sourceHeight }
      : null
  );
  const [zoom, setZoom] = useState(initialFrame?.zoom ?? 1);
  const [center, setCenter] = useState<FrameCenter>(
    initialFrame ? getFrameCenter(initialFrame) : { x: 0.5, y: 0.5 }
  );
  const [backgroundMode, setBackgroundMode] = useState<FrameBackgroundMode>(
    initialFrame?.backgroundMode ?? "blur"
  );
  const [backgroundColor, setBackgroundColor] = useState(
    initialFrame?.backgroundColor ?? DEFAULT_FRAME_BACKGROUND
  );
  const [loadError, setLoadError] = useState("");
  const previewRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef(zoom);
  const activePointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchStart = useRef<{ distance: number; zoom: number } | null>(null);
  const dragStart = useRef<{
    pointerId: number;
    x: number;
    y: number;
    center: FrameCenter;
    cropWidth: number;
    cropHeight: number;
  } | null>(null);
  const hasInitialized = useRef(Boolean(initialFrame));

  useEffect(() => {
    if (!file) {
      setSource(sourceUrl ?? "");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setSource(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file, sourceUrl]);

  const currentFrame = useMemo(
    () => dimensions
      ? createProjectImageFrame(
          dimensions.width,
          dimensions.height,
          preset.aspectRatio,
          zoom,
          center,
          backgroundMode,
          backgroundColor
        )
      : null,
    [backgroundColor, backgroundMode, center, dimensions, preset.aspectRatio, zoom]
  );

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    const element = previewRef.current;
    if (!element) return;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const nextZoom = clamp(
        zoomRef.current * Math.exp(-event.deltaY * 0.001),
        MIN_IMAGE_ZOOM,
        MAX_IMAGE_ZOOM
      );
      zoomRef.current = nextZoom;
      setZoom(nextZoom);
    };

    element.addEventListener("wheel", handleWheel, { passive: false });
    return () => element.removeEventListener("wheel", handleWheel);
  }, []);

  function handleDimensionsLoad(width: number, height: number) {
    if (width < 1 || height < 1) {
      setLoadError("The selected image could not be read.");
      return;
    }

    if (!hasInitialized.current) {
      try {
        const defaultFrame = createDefaultProjectImageFrame(
          width,
          height,
          preset.aspectRatio,
          fallbackObjectPosition
        );
        setDimensions({ width, height });
        setZoom(defaultFrame.zoom);
        setCenter(getFrameCenter(defaultFrame));
        hasInitialized.current = true;
      } catch (loadError) {
        setLoadError(loadError instanceof Error ? loadError.message : "The image dimensions are not supported.");
        return;
      }
    } else {
      setDimensions((current) => current ?? { width, height });
    }

    setLoadError("");
    onDimensionsLoad?.(width, height);
  }

  function handlePresetChange(value: string) {
    const nextIndex = Number(value);
    if (Number.isInteger(nextIndex) && presets[nextIndex]) setPresetIndex(nextIndex);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!currentFrame || saving) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    activePointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (activePointers.current.size >= 2) {
      const [first, second] = [...activePointers.current.values()];
      pinchStart.current = {
        distance: Math.hypot(second.x - first.x, second.y - first.y),
        zoom: zoomRef.current
      };
      dragStart.current = null;
      return;
    }

    dragStart.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      center,
      cropWidth: getFrameCrop(currentFrame).width,
      cropHeight: getFrameCrop(currentFrame).height
    };
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!activePointers.current.has(event.pointerId)) return;
    activePointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (activePointers.current.size >= 2 && pinchStart.current) {
      const [first, second] = [...activePointers.current.values()];
      const distance = Math.hypot(second.x - first.x, second.y - first.y);
      if (pinchStart.current.distance > 0) {
        const nextZoom = clamp(
          pinchStart.current.zoom * distance / pinchStart.current.distance,
          MIN_IMAGE_ZOOM,
          MAX_IMAGE_ZOOM
        );
        zoomRef.current = nextZoom;
        setZoom(nextZoom);
      }
      return;
    }

    const start = dragStart.current;
    if (!start || start.pointerId !== event.pointerId || !currentFrame) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (bounds.width < 1 || bounds.height < 1) return;

    const nextX = start.center.x - (event.clientX - start.x) / bounds.width * start.cropWidth;
    const nextY = start.center.y - (event.clientY - start.y) / bounds.height * start.cropHeight;
    setCenter({
      x: currentFrame.zoom < 1 ? clamp(nextX, 0, 1) : clamp(nextX, start.cropWidth / 2, 1 - start.cropWidth / 2),
      y: currentFrame.zoom < 1 ? clamp(nextY, 0, 1) : clamp(nextY, start.cropHeight / 2, 1 - start.cropHeight / 2)
    });
  }

  function finishPointer(event: ReactPointerEvent<HTMLDivElement>) {
    activePointers.current.delete(event.pointerId);
    pinchStart.current = null;
    const remaining = [...activePointers.current.entries()][0];
    if (remaining && currentFrame) {
      const [pointerId, point] = remaining;
      dragStart.current = {
        pointerId,
        x: point.x,
        y: point.y,
        center,
        cropWidth: getFrameCrop(currentFrame).width,
        cropHeight: getFrameCrop(currentFrame).height
      };
    } else {
      dragStart.current = null;
    }
  }

  function fitImage() {
    if (!dimensions) return;
    const sourceAspectRatio = dimensions.width / dimensions.height;
    const fitZoom = Math.min(
      1,
      sourceAspectRatio / preset.aspectRatio,
      preset.aspectRatio / sourceAspectRatio
    );
    setZoom(Math.max(MIN_IMAGE_ZOOM, fitZoom));
    setCenter({ x: 0.5, y: 0.5 });
  }

  function fillFrame() {
    setZoom(1);
  }

  function resetFrame() {
    if (!dimensions) return;
    const defaultFrame = createDefaultProjectImageFrame(
      dimensions.width,
      dimensions.height,
      preset.aspectRatio,
      fallbackObjectPosition
    );
    setZoom(defaultFrame.zoom);
    setCenter(getFrameCenter(defaultFrame));
    setBackgroundMode("blur");
    setBackgroundColor(DEFAULT_FRAME_BACKGROUND);
  }

  return (
    <section className="admin-image-frame-editor" aria-label="Image frame editor">
      <header className="admin-image-frame-editor-heading">
        <div>
          <strong>Image Frame Editor</strong>
          <span>Drag to pan. Use the wheel or pinch to zoom; the outlined edge is the website frame.</span>
        </div>
        <button type="button" onClick={onCancel} aria-label="Close image frame editor" disabled={saving}>×</button>
      </header>

      <label className="admin-image-frame-preset">
        <span>Website Preview</span>
        <select value={presetIndex} onChange={(event) => handlePresetChange(event.target.value)} disabled={saving}>
          {presets.map((item, index) => (
            <option key={item.label} value={index}>{item.label}</option>
          ))}
        </select>
      </label>

      <div
        ref={previewRef}
        className={`admin-image-frame-preview${currentFrame ? "" : " is-loading"}`}
        style={{ aspectRatio: String(preset.aspectRatio) }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointer}
        onPointerCancel={finishPointer}
      >
        {source ? (
          <ImageFrame
            src={source}
            alt="Website crop preview"
            frame={currentFrame}
            fallbackObjectPosition={fallbackObjectPosition}
            className="absolute inset-0"
            imageClassName="admin-image-frame-foreground"
            sizes="(max-width: 760px) 100vw, 800px"
            onDimensionsLoad={handleDimensionsLoad}
            onError={() => setLoadError("This image could not be loaded. Choose another image and try again.")}
          />
        ) : (
          <p>Choose an image to preview its frame.</p>
        )}
      </div>

      <div className="admin-image-frame-controls">
        <div className="admin-image-frame-zoom">
          <span id="project-image-zoom-label">Zoom</span>
          <button
            type="button"
            aria-label="Zoom out"
            disabled={!currentFrame || zoom <= MIN_IMAGE_ZOOM || saving}
            onClick={() => setZoom((value) => Math.max(MIN_IMAGE_ZOOM, Number((value - 0.1).toFixed(2))))}
          >
            −
          </button>
          <input
            type="range"
            min={MIN_IMAGE_ZOOM * 100}
            max={MAX_IMAGE_ZOOM * 100}
            step="1"
            value={Math.round(zoom * 100)}
            aria-labelledby="project-image-zoom-label"
            aria-valuetext={`${Math.round(zoom * 100)} percent`}
            disabled={!currentFrame || saving}
            onChange={(event) => setZoom(Number(event.target.value) / 100)}
          />
          <button
            type="button"
            aria-label="Zoom in"
            disabled={!currentFrame || zoom >= MAX_IMAGE_ZOOM || saving}
            onClick={() => setZoom((value) => Math.min(MAX_IMAGE_ZOOM, Number((value + 0.1).toFixed(2))))}
          >
            +
          </button>
          <output>{Math.round(zoom * 100)}%</output>
        </div>

        <div className="admin-image-frame-fit-actions">
          <button type="button" onClick={fitImage} disabled={!currentFrame || saving}>Fit Image</button>
          <button type="button" onClick={fillFrame} disabled={!currentFrame || saving}>Fill Frame</button>
          <button type="button" onClick={resetFrame} disabled={!currentFrame || saving}>Reset</button>
        </div>

        <div className="admin-image-frame-background">
          <label>
            <span>Background mode</span>
            <select
              value={backgroundMode}
              onChange={(event) => {
                if (event.target.value === "blur" || event.target.value === "solid") {
                  setBackgroundMode(event.target.value);
                }
              }}
              disabled={saving}
            >
              <option value="blur">Blurred image</option>
              <option value="solid">Solid color</option>
            </select>
          </label>
          {backgroundMode === "solid" && (
            <label>
              <span>Background color</span>
              <input
                type="color"
                value={backgroundColor}
                onChange={(event) => setBackgroundColor(event.target.value)}
                disabled={saving}
              />
            </label>
          )}
        </div>

        <p className="admin-image-frame-note">
          Saved zoom and position are shared by every website placement. Lower zoom reveals the selected background mode.
        </p>

        {(loadError || error) && (
          <p className="admin-image-frame-error" role="alert">{error || loadError}</p>
        )}

        <footer className="admin-image-frame-actions">
          <button type="button" onClick={onCancel} disabled={saving}>Cancel</button>
          <button
            type="button"
            className="primary"
            onClick={() => currentFrame && onSave(currentFrame)}
            disabled={!currentFrame || Boolean(loadError) || saving}
          >
            {saving ? "Saving…" : "Save Frame"}
          </button>
        </footer>
        <p className="admin-image-frame-save-note">
          {saving
            ? persistImmediately ? "Saving frame and updating public images…" : "Saving image framing…"
            : persistImmediately
              ? "Saving a frame updates this project image immediately."
              : "Save the project to persist this frame."}
        </p>
      </div>
    </section>
  );
}
