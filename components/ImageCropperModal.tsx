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
  const frameRef = useRef<HTMLDivElement>(null);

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
    if (!context) return;
    context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, targetWidth, targetHeight);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
    if (!blob) return;
    onApply(new File([blob], file.name.replace(/\.[^.]+$/, "") + "-cropped.jpg", { type: "image/jpeg" }));
  }

  return (
    <div className="image-cropper-backdrop" role="dialog" aria-modal="true" aria-label="Adjust image">
      <div className="image-cropper">
        <div className="image-cropper-heading">
          <div><strong>Adjust image</strong><span>Crop, zoom and reposition</span></div>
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
        <div className="image-cropper-actions">
          <button type="button" onClick={reset}>Reset</button>
          <button type="button" onClick={onCancel}>Cancel</button>
          <button type="button" className="primary" onClick={() => void apply()}>Apply</button>
        </div>
      </div>
    </div>
  );
}
