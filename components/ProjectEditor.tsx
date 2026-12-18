"use client";

import Link from "next/link";
import { useState } from "react";
import { saveProject } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/client";
import { ImageCropperModal } from "@/components/ImageCropperModal";
import type { Project } from "@/lib/types";

const categories = [
  "Concerts",
  "Product Launches",
  "Corporate Events",
  "Projection Mapping",
  "Technical Production",
  "Installations"
] as const;

type Props = {
  project?: Project;
};

export function ProjectEditor({ project }: Props) {
  const editing = Boolean(project);
  const [coverUrl, setCoverUrl] = useState(project?.cover_url ?? "");
  const [galleryUrls, setGalleryUrls] = useState<string[]>(project?.gallery_urls ?? []);
  const [uploading, setUploading] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [cropTarget, setCropTarget] = useState<"cover" | "gallery">("cover");
  const [galleryQueue, setGalleryQueue] = useState<File[]>([]);
  const supabase = createClient();

  async function uploadFile(file: File) {
    setUploading(true);
    const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "-")}`;
    const { error } = await supabase.storage.from("media").upload(path, file, { upsert: false });
    if (!error) {
      const { data } = supabase.storage.from("media").getPublicUrl(path);
      setUploading(false);
      return data.publicUrl;
    }
    setUploading(false);
    return "";
  }

  async function handleCover(file?: File) {
    if (!file) return;
    setCropTarget("cover");
    setCropFile(file);
  }

  async function applyCover(file: File) {
    const url = await uploadFile(file);
    if (url) setCoverUrl(url);
    setCropFile(null);
  }

  async function handleGallery(files?: FileList | null) {
    if (!files?.length) return;
    setCropTarget("gallery");
    setGalleryQueue(Array.from(files));
    setCropFile(Array.from(files)[0]);
  }

  async function applyGallery(file: File) {
    const url = await uploadFile(file);
    if (url) setGalleryUrls((current) => [...current, url]);
    const remaining = galleryQueue.slice(1);
    setGalleryQueue(remaining);
    setCropFile(remaining[0] ?? null);
  }

  return (
    <>
    {cropFile && (
      <ImageCropperModal
        file={cropFile}
        aspect={cropTarget === "cover" ? 16 / 9 : 4 / 3}
        onCancel={() => { setCropFile(null); setGalleryQueue([]); }}
        onApply={(file) => cropTarget === "cover" ? void applyCover(file) : void applyGallery(file)}
      />
    )}
    <form action={saveProject} className="admin-project-editor">
      <input type="hidden" name="id" value={project?.id ?? ""} />
      <input type="hidden" name="cover_url" value={coverUrl} />
      <input type="hidden" name="gallery_urls" value={galleryUrls.join("\n")} />

      <header className="admin-project-editor-header">
        <div>
          <p>Projects</p>
          <h1>{editing ? "Edit Project" : "Add Project"}</h1>
          <span>{editing ? "Update project details and publishing status." : "Create a project and publish it to the website."}</span>
        </div>
        <div className="admin-project-editor-header-actions">
          <Link href="/admin/projects">Back to Projects</Link>
          <button type="submit" name="status" value="draft" disabled={uploading}>Save Draft</button>
          <button type="submit" name="status" value="published" disabled={uploading} className="primary">Publish Project</button>
        </div>
      </header>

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
            <span>Featured project</span>
          </label>
        </section>

        <div className="admin-project-editor-right">
          <section className="admin-project-editor-card admin-project-cover">
            <h2>Project Cover</h2>
            {coverUrl ? (
              <div className="admin-project-cover-preview" style={{ backgroundImage: `url(${coverUrl})` }} />
            ) : (
              <div className="admin-project-cover-preview admin-project-cover-empty">No cover selected</div>
            )}
            <label
              className="admin-project-dropzone"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                void handleCover(event.dataTransfer.files?.[0]);
              }}
            >
              <input type="file" accept="image/*" onChange={(event) => void handleCover(event.target.files?.[0])} />
              <span aria-hidden="true">↑</span>
              <strong>{uploading ? "Uploading…" : "Drop cover image here"}</strong>
              <small>or click to browse</small>
            </label>
          </section>

          <section className="admin-project-editor-card admin-project-gallery">
            <h2>Project Gallery</h2>
            <div className="admin-project-gallery-grid">
              {galleryUrls.map((url, index) => (
                <div className="admin-project-gallery-item" key={`${url}-${index}`}>
                  <div style={{ backgroundImage: `url(${url})` }} />
                  <button type="button" aria-label="Remove gallery image" onClick={() => setGalleryUrls((current) => current.filter((_, itemIndex) => itemIndex !== index))}>×</button>
                </div>
              ))}
              <label className="admin-project-gallery-add">
                <input type="file" accept="image/*" multiple                 onChange={(event) => void handleGallery(event.target.files)} />
                <span>+</span>
                <small>Add to Gallery</small>
              </label>
            </div>
          </section>
        </div>
      </div>
    </form>
    </>
  );
}
