"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { saveProject, saveProjectImageFrames } from "@/app/admin/actions";
import { ImageFrame } from "@/components/ImageFrame";
import { ProjectImageFrameEditor } from "@/components/ProjectImageFrameEditor";
import { createClient } from "@/lib/supabase/client";
import {
  emptyProjectImageFrames,
  getProjectImageFrameAtAspectRatio,
  parseProjectImageFrames,
  PROJECT_CARD_ASPECT_RATIO,
  type ProjectImageFrame,
  type ProjectImageFrames
} from "@/lib/image-framing";
import type { Project } from "@/lib/types";

const categories = [
  "Concerts",
  "Product Launches",
  "Corporate Events",
  "Projection Mapping",
  "Technical Production",
  "Installations"
] as const;

const MAX_IMAGE_FILE_SIZE = 20 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

type FrameTarget =
  | {
      kind: "cover";
      sourceUrl: string;
      file?: File;
      frame: ProjectImageFrame | null;
      fallbackObjectPosition: "top";
    }
  | {
      kind: "gallery";
      galleryIndex: number | null;
      sourceUrl: string;
      file?: File;
      frame: ProjectImageFrame | null;
      fallbackObjectPosition: "center" | "bottom";
    };

function getImageFileError(file: File) {
  if (!ACCEPTED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    return `${file.name}: use a JPG, PNG, or WebP image.`;
  }
  if (file.size > MAX_IMAGE_FILE_SIZE) {
    return `${file.name}: image must be 20 MB or smaller.`;
  }
  return "";
}

function getFrameError(error: unknown) {
  return error instanceof Error ? error.message : "The image could not be uploaded. Please try again.";
}

type Props = {
  project?: Project;
  formError?: string;
};

export function ProjectEditor({ project, formError }: Props) {
  const editing = Boolean(project);
  const formRef = useRef<HTMLFormElement>(null);
  const [coverUrl, setCoverUrl] = useState(project?.cover_url ?? "");
  const [galleryUrls, setGalleryUrls] = useState<string[]>(project?.gallery_urls ?? []);
  const [imageFrames, setImageFrames] = useState<ProjectImageFrames>(() =>
    parseProjectImageFrames(project?.image_frames, project?.gallery_urls.length ?? 0)
      ?? emptyProjectImageFrames(project?.gallery_urls.length ?? 0)
  );
  const [uploading, setUploading] = useState(false);
  const [frameSaving, setFrameSaving] = useState(false);
  const [frameError, setFrameError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [frameTarget, setFrameTarget] = useState<FrameTarget | null>(null);
  const [galleryQueue, setGalleryQueue] = useState<File[]>([]);
  const supabase = createClient();
  const hasSavedFrameMetadata = parseProjectImageFrames(
    project?.image_frames,
    project?.gallery_urls.length ?? 0
  ) !== null;
  const coverPreviewFrame = imageFrames.cover
    ? getProjectImageFrameAtAspectRatio(imageFrames.cover, PROJECT_CARD_ASPECT_RATIO)
    : null;
  const formLocked = uploading || frameSaving || frameTarget !== null || galleryQueue.length > 0;

  function markDirty() {
    if (formRef.current) formRef.current.dataset.dirty = "true";
  }

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (formRef.current?.dataset.dirty === "true") {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    const guardInternalNavigation = (event: MouseEvent) => {
      if (formRef.current?.dataset.dirty !== "true" || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link) return;
      const destination = new URL(link.href, window.location.href);
      if (destination.href === window.location.href || destination.origin !== window.location.origin) return;
      if (!window.confirm("You have unsaved project changes. Leave without saving?")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", handler);
    document.addEventListener("click", guardInternalNavigation, true);
    return () => {
      window.removeEventListener("beforeunload", handler);
      document.removeEventListener("click", guardInternalNavigation, true);
    };
  }, []);

  async function uploadFile(file: File) {
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-") || "project-image";
    const path = `projects/${crypto.randomUUID()}-${safeName}`;
    const { error } = await supabase.storage
      .from("media")
      .upload(path, file, { upsert: false, contentType: file.type });
    if (error) throw new Error(error.message);

    const { data } = supabase.storage.from("media").getPublicUrl(path);
    if (!data.publicUrl) throw new Error("The uploaded image did not return a public URL.");
    return data.publicUrl;
  }

  function openCoverFile(file?: File) {
    if (!file) return;
    const error = getImageFileError(file);
    if (error) {
      setUploadError(error);
      return;
    }
    setUploadError("");
    setFrameError("");
    setGalleryQueue([]);
    setFrameTarget({
      kind: "cover",
      sourceUrl: "",
      file,
      frame: null,
      fallbackObjectPosition: "top"
    });
  }

  function openGalleryFiles(fileList?: FileList | null) {
    if (!fileList?.length) return;
    const files = Array.from(fileList);
    const firstError = files.map(getImageFileError).find(Boolean);
    if (firstError) {
      setUploadError(firstError);
      return;
    }
    setUploadError("");
    setFrameError("");
    setGalleryQueue(files.slice(1));
    setFrameTarget({
      kind: "gallery",
      galleryIndex: null,
      sourceUrl: "",
      file: files[0],
      frame: null,
      fallbackObjectPosition: "center"
    });
  }

  async function saveFrame(frame: ProjectImageFrame) {
    if (!frameTarget) return;
    const target = frameTarget;
    let nextUrl = target.sourceUrl;
    setFrameSaving(true);
    setUploadError("");
    setFrameError("");

    try {
      if (target.file) {
        setUploading(true);
        nextUrl = await uploadFile(target.file);
      }
      if (!nextUrl) throw new Error("Select an image before saving its frame.");

      let nextCoverUrl = coverUrl;
      let nextGalleryUrls = galleryUrls;
      let nextImageFrames = imageFrames;
      if (target.kind === "cover") {
        nextCoverUrl = nextUrl;
        nextImageFrames = { ...imageFrames, cover: frame };
      } else if (target.galleryIndex === null) {
        nextGalleryUrls = [...galleryUrls, nextUrl];
        nextImageFrames = { ...imageFrames, gallery: [...imageFrames.gallery, frame] };
      } else {
        nextGalleryUrls = galleryUrls.map((url, index) =>
          index === target.galleryIndex ? nextUrl : url
        );
        nextImageFrames = {
          ...imageFrames,
          gallery: imageFrames.gallery.map((item, index) =>
            index === target.galleryIndex ? frame : item
          )
        };
      }

      if (project?.id) {
        const result = await saveProjectImageFrames(
          project.id,
          nextCoverUrl,
          nextGalleryUrls,
          nextImageFrames
        );
        if (result.error) throw new Error(result.error);
      }

      setCoverUrl(nextCoverUrl);
      setGalleryUrls(nextGalleryUrls);
      setImageFrames(nextImageFrames);
      markDirty();
      setFrameTarget(null);
      if (target.kind === "gallery" && target.galleryIndex === null && galleryQueue.length > 0) {
        const [nextFile, ...remaining] = galleryQueue;
        setGalleryQueue(remaining);
        setFrameTarget({
          kind: "gallery",
          galleryIndex: null,
          sourceUrl: "",
          file: nextFile,
          frame: null,
          fallbackObjectPosition: "center"
        });
      } else {
        setGalleryQueue([]);
      }
    } catch (error) {
      if (target.file && nextUrl && nextUrl !== target.sourceUrl) {
        setFrameTarget({ ...target, sourceUrl: nextUrl, file: undefined, frame });
      }
      setFrameError(getFrameError(error));
    } finally {
      setUploading(false);
      setFrameSaving(false);
    }
  }

  function openCoverFrame() {
    setFrameError("");
    setFrameTarget({
      kind: "cover",
      sourceUrl: coverUrl,
      frame: imageFrames.cover,
      fallbackObjectPosition: "top"
    });
  }

  function openGalleryFrame(index: number) {
    setFrameError("");
    setFrameTarget({
      kind: "gallery",
      galleryIndex: index,
      sourceUrl: galleryUrls[index],
      frame: imageFrames.gallery[index] ?? null,
      fallbackObjectPosition: index === 0 ? "bottom" : "center"
    });
  }

  function replaceGalleryImage(index: number, file?: File) {
    if (!file) return;
    const error = getImageFileError(file);
    if (error) {
      setUploadError(error);
      return;
    }
    setUploadError("");
    setFrameError("");
    setGalleryQueue([]);
    setFrameTarget({
      kind: "gallery",
      galleryIndex: index,
      sourceUrl: "",
      file,
      frame: null,
      fallbackObjectPosition: index === 0 ? "bottom" : "center"
    });
  }

  function removeGalleryImage(indexToRemove: number) {
    markDirty();
    setGalleryUrls((current) => current.filter((_, index) => index !== indexToRemove));
    setImageFrames((current) => ({
      ...current,
      gallery: current.gallery.filter((_, index) => index !== indexToRemove)
    }));
  }

  function cancelFrameEditor() {
    setFrameTarget(null);
    setGalleryQueue([]);
    setFrameError("");
  }

  return (
    <form
      ref={formRef}
      action={saveProject}
      className="admin-project-editor"
      onChange={markDirty}
      onSubmit={() => {
        if (formRef.current) formRef.current.dataset.dirty = "false";
      }}
    >
      <input type="hidden" name="id" value={project?.id ?? ""} />
      <input type="hidden" name="cover_url" value={coverUrl} />
      <input type="hidden" name="gallery_urls" value={galleryUrls.join("\n")} />
      <input type="hidden" name="image_frames" value={JSON.stringify(imageFrames)} />

      <header className="admin-project-editor-header">
        <div>
          <p>Projects</p>
          <h1>{editing ? "Edit Project" : "Add Project"}</h1>
          <span>{editing ? "Update project details and publishing status." : "Create a project and publish it to the website."}</span>
        </div>
        <div className="admin-project-editor-header-actions">
          <Link href="/admin/projects">Back to Projects</Link>
          <button type="submit" name="status" value="draft" disabled={formLocked}>Save Draft</button>
          <button type="submit" name="status" value="published" disabled={formLocked} className="primary">Publish Project</button>
        </div>
      </header>

      {(uploadError || formError || (!hasSavedFrameMetadata && project?.image_frames != null)) && (
        <p
          className={uploadError || formError ? "admin-project-upload-error" : "admin-project-frame-warning"}
          role={uploadError || formError ? "alert" : "status"}
        >
          {uploadError
            || formError
            || "Saved crop settings were invalid, so default framing is shown. Adjust and save the project to replace them."}
        </p>
      )}

      <div className="admin-project-editor-grid">
        <section className="admin-project-editor-card admin-project-details">
          <h2>Project Details</h2>
          <label>
            <span>Project Title *</span>
            <input required name="title" defaultValue={project?.title} placeholder="Enter project title" />
          </label>
          <label>
            <span>Slug *</span>
            <input required name="slug" defaultValue={project?.slug} placeholder="project-url-slug" />
          </label>
          <div className="admin-project-editor-fields">
            <label>
              <span>Category *</span>
              <select required name="category" defaultValue={project?.category ?? ""}>
                <option value="" disabled>Select category</option>
                {categories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
            <label>
              <span>Year *</span>
              <input required type="number" name="year" defaultValue={project?.year ?? new Date().getFullYear()} />
            </label>
          </div>
          <label>
            <span>Client</span>
            <input name="client" defaultValue={project?.client} placeholder="Client name" />
          </label>
          <label>
            <span>Description *</span>
            <textarea required name="description" rows={8} defaultValue={project?.description} placeholder="Describe this project" />
          </label>
          <div className="admin-project-editor-seo">
            <label>
              <span>SEO Title</span>
              <input name="seo_title" defaultValue={project?.seo_title ?? ""} />
            </label>
            <label>
              <span>SEO Description</span>
              <textarea name="seo_description" rows={3} defaultValue={project?.seo_description ?? ""} />
            </label>
          </div>
          <input type="hidden" name="video_url" value={project?.video_url ?? ""} />
          <label className="admin-project-featured">
            <input type="checkbox" name="featured" defaultChecked={project?.featured} />
            <span>Feature on homepage (published projects only)</span>
          </label>
        </section>

        <div className="admin-project-editor-right">
          <section className="admin-project-editor-card admin-project-cover">
            <h2>Project Cover</h2>
            {coverUrl ? (
              <div
                className="admin-project-cover-preview"
                style={{ aspectRatio: String(PROJECT_CARD_ASPECT_RATIO) }}
              >
                <ImageFrame
                  src={coverUrl}
                  alt={`${project?.title || "Project"} cover preview`}
                  frame={coverPreviewFrame}
                  fallbackObjectPosition="top"
                  className="absolute inset-0"
                  sizes="(max-width: 760px) 100vw, 600px"
                />
              </div>
            ) : (
              <div
                className="admin-project-cover-preview admin-project-cover-empty"
                style={{ aspectRatio: String(PROJECT_CARD_ASPECT_RATIO) }}
              >
                No cover selected
              </div>
            )}
            <div className="admin-project-image-actions">
              {coverUrl && (
                <button type="button" onClick={openCoverFrame} disabled={formLocked}>
                  Adjust Frame
                </button>
              )}
              <label className="admin-project-upload-button">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                  onChange={(event) => {
                    openCoverFile(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                  disabled={formLocked}
                />
                {coverUrl ? "Replace Image" : "Upload Image"}
              </label>
            </div>
            <label
              className="admin-project-dropzone"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                openCoverFile(event.dataTransfer.files?.[0]);
              }}
            >
              <span aria-hidden="true">↑</span>
              <strong>Drop cover image here</strong>
              <small>JPG, PNG, or WebP · up to 20 MB</small>
            </label>
            {frameTarget?.kind === "cover" && (
              <ProjectImageFrameEditor
                key={`${frameTarget.file?.name ?? frameTarget.sourceUrl}-cover`}
                sourceUrl={frameTarget.sourceUrl}
                file={frameTarget.file}
                frame={frameTarget.frame}
                imageKind="cover"
                fallbackObjectPosition={frameTarget.fallbackObjectPosition}
                onSave={saveFrame}
                onCancel={cancelFrameEditor}
                persistImmediately={Boolean(project?.id)}
                saving={frameSaving || uploading}
                error={frameError}
              />
            )}
          </section>

          <section className="admin-project-editor-card admin-project-gallery">
            <h2>Project Gallery</h2>
            <div className="admin-project-gallery-grid">
              {galleryUrls.map((url, index) => (
                <article className="admin-project-gallery-item" key={`${url}-${index}`}>
                  <div
                    className="admin-project-gallery-thumbnail"
                    style={{
                      aspectRatio: String(imageFrames.gallery[index]?.aspectRatio ?? 16 / 9)
                    }}
                  >
                    <ImageFrame
                      src={url}
                      alt={`${project?.title || "Project"} gallery image ${index + 1} preview`}
                      frame={imageFrames.gallery[index] ?? null}
                      fallbackObjectPosition={index === 0 ? "bottom" : "center"}
                      className="absolute inset-0"
                      sizes="(max-width: 760px) 100vw, 300px"
                    />
                  </div>
                  <div className="admin-project-gallery-item-actions">
                    <button type="button" onClick={() => openGalleryFrame(index)} disabled={formLocked}>Adjust Frame</button>
                    <label className="admin-project-upload-button">
                      Replace
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                        onChange={(event) => {
                          replaceGalleryImage(index, event.target.files?.[0]);
                          event.target.value = "";
                        }}
                        disabled={formLocked}
                      />
                    </label>
                    <button type="button" aria-label={`Remove gallery image ${index + 1}`} onClick={() => removeGalleryImage(index)} disabled={formLocked}>Remove</button>
                  </div>
                </article>
              ))}
              <label className="admin-project-gallery-add">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                  multiple
                  onChange={(event) => {
                    openGalleryFiles(event.target.files);
                    event.target.value = "";
                  }}
                  disabled={formLocked}
                />
                <span>+</span>
                <small>Add to Gallery</small>
              </label>
            </div>
            {frameTarget?.kind === "gallery" && (
              <ProjectImageFrameEditor
                key={`${frameTarget.file?.name ?? frameTarget.sourceUrl}-gallery-${frameTarget.galleryIndex ?? "new"}`}
                sourceUrl={frameTarget.sourceUrl}
                file={frameTarget.file}
                frame={frameTarget.frame}
                imageKind="gallery"
                fallbackObjectPosition={frameTarget.fallbackObjectPosition}
                onSave={saveFrame}
                onCancel={cancelFrameEditor}
                persistImmediately={Boolean(project?.id)}
                saving={frameSaving || uploading}
                error={frameError}
              />
            )}
          </section>
        </div>
      </div>
    </form>
  );
}
