"use client";

import { useEffect, useRef, useState } from "react";
import { saveSettings } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/client";
import { ImageCropperModal } from "@/components/ImageCropperModal";
import { RefreshRetryButton } from "@/components/RouteRecovery";

type Settings = Record<string, unknown>;

function text(settings: Settings, key: string, fallback = "") {
  const value = settings[key];
  return value === null || value === undefined ? fallback : String(value);
}

function jsonText(settings: Settings, key: string, fallback: unknown) {
  const value = settings[key];
  if (value === null || value === undefined) return JSON.stringify(fallback, null, 2);
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function ImageField({ name, label, value, onChange }: { name: string; label: string; value: string; onChange: (value: string) => void }) {
  const supabase = createClient();
  const [broken, setBroken] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);

  async function upload(file?: File) {
    if (!file) return;
    setUploading(true);
    const path = `settings/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "-")}`;
    const { error } = await supabase.storage.from("media").upload(path, file);
    if (!error) {
      const url = supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
      onChange(url);
      setBroken(false);
    }
    setUploading(false);
  }

  return (
    <>
    {cropFile && (
      <ImageCropperModal
        file={cropFile}
        aspect={name === "hero_image_url" || name.endsWith("_image_url") ? 16 / 9 : 4 / 3}
        onCancel={() => setCropFile(null)}
        onApply={(file) => {
          setCropFile(null);
          void (async () => {
            await upload(file);
          })();
        }}
      />
    )}
    <div className="admin-settings-image-field">
      <label>
        <span>{label}</span>
        <input name={name} value={value} onChange={(event) => { onChange(event.target.value); setBroken(false); }} placeholder="/assets/image.jpg or https://..." />
      </label>
      {value && (
        <div className={`admin-settings-image-preview${broken ? " broken" : ""}`}>
          {!broken ? <img src={value} alt="" onError={() => setBroken(true)} /> : <span>Image unavailable</span>}
        </div>
      )}
      <label className="admin-settings-upload">
        <input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) setCropFile(file); }} />
        {uploading ? "Uploading…" : "Upload image"}
      </label>
    </div>
    </>
  );
}

export function AdminSettingsForm({ settings, status, statusType, loadError = false }: {
  settings: Settings;
  status: string;
  statusType: "none" | "success" | "error";
  loadError?: boolean;
}) {
  const social = (settings.social_links && typeof settings.social_links === "object" ? settings.social_links : {}) as Settings;
  const [values, setValues] = useState<Record<string, string>>(() => ({
    hero_image_url: text(settings, "hero_image_url"),
    work_image_url: text(settings, "work_image_url"),
    services_image_url: text(settings, "services_image_url"),
    about_image_url: text(settings, "about_image_url"),
    contact_image_url: text(settings, "contact_image_url")
  }));
  const [jsonErrors, setJsonErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const previousStatusType = useRef(statusType);

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (formRef.current?.dataset.dirty === "true") {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const justSaved = previousStatusType.current !== statusType && statusType === "success";
    previousStatusType.current = statusType;
    if (justSaved) form.dataset.dirty = "false";
    if (form.dataset.dirty === "true") return;
    form.reset();
    setValues({
      hero_image_url: text(settings, "hero_image_url"),
      work_image_url: text(settings, "work_image_url"),
      services_image_url: text(settings, "services_image_url"),
      about_image_url: text(settings, "about_image_url"),
      contact_image_url: text(settings, "contact_image_url")
    });
  }, [settings, statusType]);

  function markDirty() {
    if (formRef.current) formRef.current.dataset.dirty = "true";
  }

  function validateJson(form: HTMLFormElement) {
    const next: Record<string, string> = {};
    for (const name of ["navigation_labels", "about_stats", "about_features"]) {
      const raw = String(new FormData(form).get(name) ?? "");
      if (!raw.trim()) {
        next[name] = `${name.replaceAll("_", " ")} cannot be empty.`;
        continue;
      }
      try {
        JSON.parse(raw);
      } catch (error) {
        next[name] = error instanceof Error ? error.message : "Invalid JSON.";
      }
    }
    setJsonErrors(next);
    return Object.keys(next).length === 0;
  }

  const pageHeroes = [
    ["Work", "work"],
    ["Services", "services"],
    ["About", "about"],
    ["Contact", "contact"]
  ] as const;

  return (
    <div className="admin-settings-page">
      <form
        ref={formRef}
        action={saveSettings}
        onChange={markDirty}
        onSubmit={(event) => {
          if (!validateJson(event.currentTarget)) event.preventDefault();
          else setSubmitting(true);
        }}
      >
        <header className="admin-settings-header">
          <div>
            <p>Admin</p>
            <h1>Website Settings</h1>
            <span>Manage your company details, page content and website metadata.</span>
          </div>
          <button type="submit" disabled={submitting} className="admin-settings-save">{submitting ? "Saving…" : "Save Changes"}</button>
        </header>

        {status && <div className={`admin-settings-status ${statusType}`} role="status">{status}</div>}
        {loadError && <RefreshRetryButton label="Retry loading settings" />}

        <section className="admin-settings-card">
          <h2>Company Information</h2>
          <div className="admin-settings-grid">
            <label><span>Logo text</span><input name="logo_text" defaultValue={text(settings, "logo_text", "VAM")} /></label>
            <label><span>Company name</span><input name="company_name" defaultValue={text(settings, "company_name", "VAM")} /></label>
            <label><span>Contact email</span><input type="email" name="contact_email" defaultValue={text(settings, "contact_email")} /></label>
            <label><span>Contact phone</span><input name="contact_phone" defaultValue={text(settings, "contact_phone")} /></label>
            <label><span>Booking email</span><input type="email" name="booking_email" defaultValue={text(settings, "booking_email")} /></label>
            <label><span>Footer text</span><input name="footer_text" defaultValue={text(settings, "footer_text")} /></label>
          </div>
        </section>

        <section className="admin-settings-card">
          <h2>Homepage Content</h2>
          <div className="admin-settings-grid">
            <label><span>Hero eyebrow</span><input name="hero_eyebrow" defaultValue={text(settings, "hero_eyebrow")} /></label>
            <label><span>Hero CTA text</span><input name="hero_cta_text" defaultValue={text(settings, "hero_cta_text")} /></label>
            <label className="full"><span>Homepage headline</span><input name="hero_headline" defaultValue={text(settings, "hero_headline")} /></label>
            <label className="full"><span>Homepage description</span><textarea name="hero_description" rows={4} defaultValue={text(settings, "hero_description")} /></label>
            <ImageField name="hero_image_url" label="Homepage hero image" value={values.hero_image_url} onChange={(value) => setValues((current) => ({ ...current, hero_image_url: value }))} />
            <label><span>Homepage CTA URL</span><input name="hero_cta_url" defaultValue={text(settings, "hero_cta_url")} /></label>
          </div>
        </section>

        <section className="admin-settings-card">
          <h2>Page Hero Content</h2>
          <div className="admin-settings-page-heroes">
            {pageHeroes.map(([label, key]) => (
              <details key={key} open={key === "work"}>
                <summary>{label}</summary>
                <div className="admin-settings-grid">
                  <label><span>Eyebrow</span><input name={`${key}_eyebrow`} defaultValue={text(settings, `${key}_eyebrow`)} /></label>
                  <ImageField name={`${key}_image_url`} label="Image" value={values[`${key}_image_url`] ?? ""} onChange={(value) => setValues((current) => ({ ...current, [`${key}_image_url`]: value }))} />
                  <label className="full"><span>Title</span><input name={`${key}_title`} defaultValue={text(settings, `${key}_title`)} /></label>
                  <label className="full"><span>Description</span><textarea name={`${key}_description`} rows={3} defaultValue={text(settings, `${key}_description`)} /></label>
                  {key === "services" && (
                    <>
                      <label><span>Services section title</span><input name="services_section_title" defaultValue={text(settings, "services_section_title")} /></label>
                      <label className="full"><span>Services section description</span><textarea name="services_section_description" rows={3} defaultValue={text(settings, "services_section_description")} /></label>
                    </>
                  )}
                  {key === "about" && (
                    <>
                      <label className="full"><span>About story title</span><input name="about_story_title" defaultValue={text(settings, "about_story_title")} /></label>
                      <label className="full"><span>About story body</span><textarea name="about_story_body" rows={5} defaultValue={text(settings, "about_story_body")} /></label>
                    </>
                  )}
                </div>
              </details>
            ))}
          </div>
        </section>

        <section className="admin-settings-card">
          <h2>Contact and Location</h2>
          <div className="admin-settings-grid">
            <label><span>Address line 1</span><input name="address_line1" defaultValue={text(settings, "address_line1")} /></label>
            <label><span>Address line 2</span><input name="address_line2" defaultValue={text(settings, "address_line2")} /></label>
            <label><span>Country</span><input name="country" defaultValue={text(settings, "country")} /></label>
            <label><span>Business-hours days</span><input name="hours_days" defaultValue={text(settings, "hours_days")} /></label>
            <label className="full"><span>Business-hours time</span><input name="hours_time" defaultValue={text(settings, "hours_time")} /></label>
            <label><span>Instagram URL</span><input name="instagram" defaultValue={text(social, "instagram")} /></label>
            <label><span>LinkedIn URL</span><input name="linkedin" defaultValue={text(social, "linkedin")} /></label>
          </div>
        </section>

        <section className="admin-settings-card">
          <h2>Advanced Content</h2>
          {[
            ["navigation_labels", "Navigation labels", {}, 5],
            ["about_stats", "About stats", [], 7],
            ["about_features", "About features", [], 12]
          ].map(([name, label, fallback, rows]) => (
            <label className="admin-settings-json full" key={String(name)}>
              <span>{String(label)} (JSON)</span>
              <textarea name={String(name)} rows={Number(rows)} defaultValue={jsonText(settings, String(name), fallback)} onChange={() => setJsonErrors((current) => ({ ...current, [String(name)]: "" }))} />
              {jsonErrors[String(name)] && <small>{jsonErrors[String(name)]}</small>}
            </label>
          ))}
          <div className="admin-settings-grid">
            <label className="full"><span>SEO title</span><input name="seo_title" defaultValue={text(settings, "seo_title")} /></label>
            <label className="full"><span>SEO description</span><textarea name="seo_description" rows={3} defaultValue={text(settings, "seo_description")} /></label>
          </div>
        </section>

        <div className="admin-settings-footer">
          <button type="submit" disabled={submitting} className="admin-settings-save">{submitting ? "Saving…" : "Save Changes"}</button>
        </div>
      </form>
    </div>
  );
}
