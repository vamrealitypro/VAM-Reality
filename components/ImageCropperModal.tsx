"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  file: File;
  aspect: number;
  onCancel: () => void;
  onApply: (file: File) => void;
};

export function ImageCropperModal({ file, aspect, onCancel, onApply }: Props) {
  const [src, setSrc] = useState("");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const [error, setError] = useState("");
  const frameRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const onCancelRef = useRef(onCancel);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function reset() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  async function apply() {
    setError("");
    try {
      const image = new Image();
      image.src = src;
      await image.decode();
      const targetWidth = 1200;
      const targetHeight = Math.round(targetWidth / aspect);
      let sourceWidth: number;
      let sourceHeight: number;
      if (image.naturalWidth / image.naturalHeight > aspect) {
        sourceHeight = image.naturalHeight / zoom;
        sourceWidth = sourceHeight * aspect;
      } else {
        sourceWidth = image.naturalWidth / zoom;
        sourceHeight = sourceWidth / aspect;
      }
      const availableX = Math.max(0, image.naturalWidth - sourceWidth);
      const availableY = Math.max(0, image.naturalHeight - sourceHeight);
      const sourceX = Math.max(0, Math.min(availableX, (image.naturalWidth - sourceWidth) / 2 + pan.x * availableX / 2));
      const sourceY = Math.max(0, Math.min(availableY, (image.naturalHeight - sourceHeight) / 2 + pan.y * availableY / 2));
      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Image canvas is unavailable.");
      context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, targetWidth, targetHeight);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
      if (!blob) throw new Error("Cropped image data could not be created.");
      onApply(new File([blob], file.name.replace(/\.[^.]+$/, "") + "-cropped.jpg", { type: "image/jpeg" }));
    } catch (cropError) {
      console.error("Failed to crop image:", cropError);
      setError("The image could not be processed. Choose another image or try again.");
    }
  }

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    cancelButtonRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCancelRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      ));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);

  return (
    <div className="image-cropper-backdrop" role="dialog" aria-modal="true" aria-labelledby="image-cropper-title">
      <div ref={dialogRef} className="image-cropper">
        <div className="image-cropper-heading">
          <div><strong id="image-cropper-title">Adjust image</strong><span>Crop, zoom and reposition</span></div>
          <button type="button" onClick={onCancel} aria-label="Close">×</button>
        </div>
        <div
          ref={frameRef}
          className="image-cropper-frame"
          style={{ aspectRatio: String(aspect) }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            setDragStart({ x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y });
          }}
          onPointerMove={(event) => {
            if (!dragStart || !frameRef.current) return;
            const rect = frameRef.current.getBoundingClientRect();
            setPan({
              x: Math.max(-1, Math.min(1, dragStart.panX - (event.clientX - dragStart.x) / (rect.width / 2))),
              y: Math.max(-1, Math.min(1, dragStart.panY - (event.clientY - dragStart.y) / (rect.height / 2)))
            });
          }}
          onPointerUp={() => setDragStart(null)}
        >
          {src && (
            <img
              src={src}
              alt=""
              draggable={false}
              style={{ transform: `translate(${pan.x * 8}% , ${pan.y * 8}%) scale(${zoom})` }}
            />
          )}
        </div>
        <label className="image-cropper-zoom">
          <span>Zoom</span>
          <input type="range" min="1" max="3" step=".01" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} />
        </label>
        {error && <p className="image-cropper-error" role="alert">{error}</p>}
        <div className="image-cropper-actions">
          <button type="button" onClick={reset}>Reset</button>
          <button ref={cancelButtonRef} type="button" onClick={onCancel}>Cancel</button>
          <button type="button" className="primary" onClick={() => void apply()}>Apply</button>
        </div>
      </div>
    </div>
  );
}
