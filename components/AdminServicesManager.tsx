"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { deleteService, saveService } from "@/app/admin/actions";
import { ImageCropperModal } from "@/components/ImageCropperModal";
import { ProjectImageFrameEditor } from "@/components/ProjectImageFrameEditor";
import { ContentImage } from "@/components/ContentImage";
import type { ProjectImageFrame } from "@/lib/image-framing";

type Service = {
  id: string;
  title: string;
  description: string;
  capabilities: string[];
  image_url: string;
  image_frame: ProjectImageFrame | null;
};

type Props = {
  initialServices: Service[];
  initialError?: boolean;
  notification?: string;
};

export function AdminServicesManager({ initialServices, initialError, notification }: Props) {
  const supabase = createClient();
  const [services, setServices] = useState(initialServices);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError ?? false);
  const [editor, setEditor] = useState<Service | "new" | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  async function loadServices() {
    setLoading(true);
    setError(false);
    try {
      const { data, error: loadError } = await supabase.from("services").select("*").order("created_at");
      if (loadError) {
        console.error("Failed to load admin services:", loadError.message);
        setError(true);
      } else {
        setServices((data as Service[]) ?? []);
      }
    } catch (loadError) {
      console.error("Failed to load admin services:", loadError);
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialError) void loadServices();
  }, []);

  useEffect(() => {
    setServices(initialServices);
    setError(initialError ?? false);
  }, [initialServices, initialError]);

  async function uploadImage(file?: File) {
    if (!file) return "";
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type.toLowerCase())) {
      setUploadError("Choose a JPG, PNG, or WebP image.");
      return "";
    }
    if (file.size > 20 * 1024 * 1024) {
      setUploadError("Image must be 20 MB or smaller.");
      return "";
    }
    setUploading(true);
    const path = `services/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "-")}`;
    setUploadError("");
    try {
      const { error: storageError } = await supabase.storage.from("media").upload(path, file);
      if (storageError) {
        console.error("Failed to upload service image:", storageError.message);
        setUploadError(`Image upload failed: ${storageError.message}`);
        return "";
      }
      const publicUrl = supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
      if (!publicUrl) {
        setUploadError("The uploaded image did not return a public URL.");
        return "";
      }
      return publicUrl;
    } catch (error) {
      console.error("Failed to upload service image:", error);
      setUploadError("Image upload failed. Check your connection and try again.");
      return "";
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="admin-services-page">
      {notification && <div className="admin-services-notification" role="status">{notification}</div>}
      <div className="admin-services-heading">
        <div>
          <p>Content</p>
          <h1>Services</h1>
          <span>Manage the services displayed on the VAM website.</span>
        </div>
        <button type="button" className="admin-services-add" onClick={() => setEditor("new")}>+ Add Service</button>
      </div>

      {loading ? (
        <div className="admin-services-state" role="status" aria-live="polite">Loading services…</div>
      ) : error ? (
        <div className="admin-services-state">
          <h2>Services could not be loaded</h2>
          <p>Check your connection and try again.</p>
          <button type="button" onClick={() => void loadServices()} className="admin-services-add">Retry</button>
        </div>
      ) : services.length === 0 ? (
        <section className="admin-services-empty">
          <h2>No services yet</h2>
          <p>Add your first service to display it on the VAM website.</p>
          <button type="button" onClick={() => setEditor("new")} className="admin-services-add">+ Add Service</button>
        </section>
      ) : (
        <div className="admin-services-grid">
          {services.map((service) => (
            <article className="admin-service-card" key={service.id}>
              <ContentImage
                src={service.image_url}
                alt={`${service.title} cover`}
                frame={service.image_frame}
                className={`admin-service-image${service.image_url ? "" : " empty"}`}
                sizes="(max-width: 700px) 100vw, 35vw"
              />
              <div className="admin-service-card-body">
                <h2>{service.title}</h2>
                <p>{service.description}</p>
                <span>{service.capabilities?.length ?? 0} capabilities</span>
                <div className="admin-service-actions">
                  <button type="button" onClick={() => setEditor(service)}>Edit</button>
                  <form action={deleteService} onSubmit={(event) => {
                    if (!window.confirm(`Delete "${service.title}"? This action cannot be undone.`)) event.preventDefault();
                  }}>
                    <input type="hidden" name="id" value={service.id} />
                    <button type="submit" className="delete">Delete</button>
                  </form>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {editor && (
        <ServiceEditor
          service={editor === "new" ? undefined : editor}
          uploading={uploading}
          uploadError={uploadError}
          uploadImage={uploadImage}
          onClose={() => setEditor(null)}
        />
      )}
    </div>
  );
}

function ServiceEditor({ service, uploading, uploadError, uploadImage, onClose }: {
  service?: Service;
  uploading: boolean;
  uploadError: string;
  uploadImage: (file?: File) => Promise<string>;
  onClose: () => void;
}) {
  const [imageUrl, setImageUrl] = useState(service?.image_url ?? "");
  const [imageFrame, setImageFrame] = useState<ProjectImageFrame | null>(service?.image_frame ?? null);
  const [capabilities, setCapabilities] = useState<string[]>(service?.capabilities?.length ? service.capabilities : [""]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [frameEditorOpen, setFrameEditorOpen] = useState(false);
  const [dirty, setDirty] = useState(false);

  function closeEditor() {
    if (dirty && !window.confirm("Discard your unsaved service changes?")) return;
    onClose();
  }

  function validate(form: HTMLFormElement) {
    const data = new FormData(form);
    const next: Record<string, string> = {};
    if (!String(data.get("title") ?? "").trim()) next.title = "Service title is required.";
    if (!String(data.get("description") ?? "").trim()) next.description = "Description is required.";
    if (!capabilities.some((item) => item.trim())) next.capabilities = "Add at least one capability.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  return (
    <>
    {cropFile && (
      <ImageCropperModal
        file={cropFile}
        aspect={16 / 9}
        onCancel={() => setCropFile(null)}
        onApply={(file) => {
          setCropFile(null);
          void (async () => {
            const url = await uploadImage(file);
            if (url) {
              setImageUrl(url);
              setImageFrame(null);
              setDirty(true);
            }
          })();
        }}
      />
    )}
    <div className="admin-service-modal-backdrop" role="presentation">
      <form
        action={saveService}
        className="admin-service-editor"
        onChange={() => setDirty(true)}
        onSubmit={(event) => { if (!validate(event.currentTarget)) event.preventDefault(); }}
      >
        <input type="hidden" name="id" value={service?.id ?? ""} />
        <input type="hidden" name="image_url" value={imageUrl} />
        <input type="hidden" name="image_frame" value={JSON.stringify(imageFrame)} />
        <input type="hidden" name="capabilities" value={capabilities.join("\n")} />
        <div className="admin-service-editor-heading">
          <div><p>Content</p><h2>{service ? "Edit Service" : "Add Service"}</h2></div>
          <button type="button" onClick={closeEditor} aria-label="Close service editor">×</button>
        </div>
        <div className="admin-service-editor-grid">
          <div className="admin-service-fields">
            <label><span>Service Title *</span><input name="title" defaultValue={service?.title ?? ""} onChange={() => setErrors((current) => ({ ...current, title: "" }))} />{errors.title && <small>{errors.title}</small>}</label>
            <label><span>Description *</span><textarea name="description" rows={5} defaultValue={service?.description ?? ""} onChange={() => setErrors((current) => ({ ...current, description: "" }))} />{errors.description && <small>{errors.description}</small>}</label>
            <fieldset>
              <legend>Capabilities</legend>
              {capabilities.map((capability, index) => (
                <div className="admin-service-capability" key={index}>
                  <input value={capability} aria-label={`Capability ${index + 1}`} onChange={(event) => setCapabilities((current) => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} />
                  {capabilities.length > 1 && <button type="button" onClick={() => { setDirty(true); setCapabilities((current) => current.filter((_, itemIndex) => itemIndex !== index)); }} aria-label={`Remove capability ${index + 1}`}>×</button>}
                </div>
              ))}
              <button type="button" className="admin-service-add-capability" onClick={() => { setDirty(true); setCapabilities((current) => [...current, ""]); }}>+ Add Capability</button>
              {errors.capabilities && <small>{errors.capabilities}</small>}
            </fieldset>
          </div>
          <div className="admin-service-image-editor">
            <span>Cover Image</span>
            {uploadError && <p className="admin-service-upload-error" role="alert">{uploadError}</p>}
            {imageUrl ? (
              <ContentImage
                src={imageUrl}
                alt="Service cover preview"
                frame={imageFrame}
                className="admin-service-image-preview"
                sizes="400px"
              />
            ) : (
              <div className="admin-service-image-preview empty">No cover image selected</div>
            )}
            <button type="button" className="admin-image-frame-open" disabled={!imageUrl} onClick={() => setFrameEditorOpen(true)}>
              Adjust image frame
            </button>
            {frameEditorOpen && (
              <ProjectImageFrameEditor
                sourceUrl={imageUrl}
                frame={imageFrame}
                imageKind="content"
                aspectRatio={16 / 9}
                fallbackObjectPosition="center"
                onSave={(frame) => {
                  setImageFrame(frame);
                  setDirty(true);
                  setFrameEditorOpen(false);
                }}
                onCancel={() => setFrameEditorOpen(false)}
              />
            )}
            <label className="admin-service-upload">
              <input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) setCropFile(file); }} />
              {uploading ? "Uploading…" : "Replace Image"}
            </label>
            <label className="admin-service-url"><span>Image URL (optional)</span><input value={imageUrl} onChange={(event) => { setImageUrl(event.target.value); setImageFrame(null); }} /></label>
          </div>
        </div>
        <div className="admin-service-editor-actions">
          <button type="button" onClick={closeEditor}>Cancel</button>
          <button type="submit" className="primary" disabled={uploading}>Save Service</button>
        </div>
      </form>
    </div>
    </>
  );
}
