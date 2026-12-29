"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ImageCropperModal } from "@/components/ImageCropperModal";

type MediaItem = {
  id: string;
  path: string;
  public_url: string;
  alt_text: string;
  size_bytes: number;
};

const maxImageSize = 20 * 1024 * 1024;
const acceptedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function getFileError(file: File) {
  if (!acceptedImageTypes.has(file.type.toLowerCase())) return "Choose a JPG, PNG, or WebP image.";
  if (file.size > maxImageSize) return "Image must be 20 MB or smaller.";
  return "";
}

export function MediaLibrary() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [removingId, setRemovingId] = useState("");
  const [loadError, setLoadError] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const supabase = createClient();

  function chooseFile(file?: File) {
    if (!file) return;
    const error = getFileError(file);
    if (error) {
      setMessage(error);
      setMessageType("error");
      return;
    }
    setMessage("");
    setMessageType("");
    setCropFile(file);
  }

  async function load() {
    setLoading(true);
    setLoadError(false);
    try {
      const { data, error } = await supabase.from("media").select("*").order("created_at", { ascending: false });
      if (error) {
        console.error("Failed to load media library:", error.message);
        setLoadError(true);
        return;
      }
      setItems((data as MediaItem[]) ?? []);
    } catch (error) {
      console.error("Failed to load media library:", error);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function upload(file?: File) {
    if (!file) return;
    const fileError = getFileError(file);
    if (fileError) {
      setMessage(fileError);
      setMessageType("error");
      return;
    }

    setUploading(true);
    setMessage("Uploading image…");
    setMessageType("");
    const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "-")}`;
    try {
      const { error: uploadError } = await supabase.storage.from("media").upload(path, file, {
        contentType: file.type,
        upsert: false
      });
      if (uploadError) {
        setMessage(`Image upload failed: ${uploadError.message}`);
        setMessageType("error");
        return;
      }
      const publicUrl = supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
      if (!publicUrl) {
        const { error: cleanupError } = await supabase.storage.from("media").remove([path]);
        if (cleanupError) console.error("Failed to clean up media without a public URL:", cleanupError.message);
        setMessage(cleanupError
          ? "No public URL was returned, and the uploaded file could not be removed. Ask an administrator to review storage."
          : "The image could not be added because a public URL was not returned.");
        setMessageType("error");
        return;
      }
      const { error: insertError } = await supabase.from("media").insert({
        path,
        public_url: publicUrl,
        alt_text: file.name,
        size_bytes: file.size
      });
      if (insertError) {
        const { error: cleanupError } = await supabase.storage.from("media").remove([path]);
        if (cleanupError) console.error("Failed to clean up uploaded media after metadata save failed:", cleanupError.message);
        console.error("Failed to save media record:", insertError.message);
        setMessage("The image could not be added to the library. Check access and try again.");
        setMessageType("error");
        return;
      }
      setMessage("Image uploaded successfully.");
      setMessageType("success");
      await load();
    } catch (error) {
      console.error("Media upload failed:", error);
      setMessage("Image upload failed. Check your connection and try again.");
      setMessageType("error");
    } finally {
      setUploading(false);
    }
  }

  async function remove(item: MediaItem) {
    if (!window.confirm(`Delete "${item.alt_text || item.path}" from the media library? This cannot be undone.`)) return;
    setRemovingId(item.id);
    setMessage("");
    setMessageType("");
    try {
      const { error: storageError } = await supabase.storage.from("media").remove([item.path]);
      if (storageError) {
        console.error("Failed to delete media file:", storageError.message);
        setMessage("The image file could not be deleted. No library record was removed.");
        setMessageType("error");
        return;
      }
      const { error: recordError } = await supabase.from("media").delete().eq("id", item.id);
      if (recordError) {
        console.error("Failed to delete media record:", recordError.message);
        setMessage("The image file was deleted, but its library record could not be removed.");
        setMessageType("error");
        await load();
        return;
      }
      setMessage("Image deleted.");
      setMessageType("success");
      await load();
    } catch (error) {
      console.error("Media deletion failed:", error);
      setMessage("Image deletion failed. Check your connection and try again.");
      setMessageType("error");
    } finally {
      setRemovingId("");
    }
  }

  async function saveAltText(item: MediaItem, altText: string) {
    if (altText === item.alt_text) return;
    const { error } = await supabase.from("media").update({ alt_text: altText }).eq("id", item.id);
    if (error) {
      console.error("Failed to update media alt text:", error.message);
      setMessage("Image description could not be saved.");
      setMessageType("error");
      return;
    }
    setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, alt_text: altText } : entry));
    setMessage("Image description saved.");
    setMessageType("success");
  }

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((item) => `${item.path} ${item.alt_text}`.toLowerCase().includes(term));
  }, [items, search]);

  return (
    <>
      {cropFile && (
        <ImageCropperModal
          file={cropFile}
          aspect={4 / 3}
          onCancel={() => setCropFile(null)}
          onApply={(file) => { setCropFile(null); void upload(file); }}
        />
      )}
      <div className="admin-media-page">
        <header className="admin-media-heading">
          <div><p>Assets</p><h1>Media Library</h1><span>Manage images used across the VAM website.</span></div>
          <label className="admin-media-upload">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              disabled={uploading}
              onChange={(event) => {
                chooseFile(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            {uploading ? "Uploading…" : "Upload Image"}
          </label>
        </header>

        {message && <p className={`admin-media-message ${messageType}`} role={messageType === "error" ? "alert" : "status"}>{message}</p>}
        {uploading && <div className="admin-media-progress" role="status"><span />Uploading image to the media library…</div>}
        <label className="admin-media-search">
          <span>Search media</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by file name or description" type="search" />
        </label>

        {loading ? (
          <p className="admin-media-state" role="status" aria-live="polite">Loading media…</p>
        ) : loadError ? (
          <section className="admin-media-state error" role="alert">
            <h2>Media could not be loaded</h2>
            <p>Check the connection and permissions, then retry.</p>
            <button type="button" onClick={() => void load()}>Retry loading media</button>
          </section>
        ) : items.length === 0 ? (
          <section className="admin-media-empty">
            <span className="admin-media-empty-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8.5" cy="9" r="1.5" /><path d="m21 15-5-5L5 20" /></svg>
            </span>
            <h2>No media uploaded yet</h2>
            <p>Upload an image to use it in project, service, and website content.</p>
            <label className="admin-media-upload secondary">
              <input type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onChange={(event) => {
                chooseFile(event.target.files?.[0]);
                event.target.value = "";
              }} />
              Upload Image
            </label>
          </section>
        ) : visible.length === 0 ? (
          <p className="admin-media-no-results">No images match that search.</p>
        ) : (
          <div className="admin-media-grid">
            {visible.map((item) => (
              <article key={item.id} className="admin-media-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.public_url} alt={item.alt_text} className="admin-media-preview" />
                <div className="admin-media-card-body">
                  <p title={item.path}>{item.path.split("/").pop()}</p>
                  <label><span>Image description</span><input defaultValue={item.alt_text} onBlur={(event) => void saveAltText(item, event.currentTarget.value)} /></label>
                  <div className="admin-media-card-footer">
                    <span>{Math.ceil(item.size_bytes / 1024).toLocaleString("en-US")} KB</span>
                    <button type="button" disabled={removingId === item.id} onClick={() => void remove(item)}>{removingId === item.id ? "Deleting…" : "Delete"}</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
