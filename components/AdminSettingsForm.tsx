"use client";

import { useEffect, useRef, useState } from "react";
import { saveSettings } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/client";
import { ImageFrame } from "@/components/ImageFrame";
import { ImageCropperModal } from "@/components/ImageCropperModal";
import { ProjectImageFrameEditor } from "@/components/ProjectImageFrameEditor";
import { RefreshRetryButton } from "@/components/RouteRecovery";
import type { AboutFeature } from "@/lib/site-settings";
import {
  parseProjectImageFrame,
  parseProjectImageFrameMap,
  type ProjectImageFrame,
  type ProjectImageFrameMap
} from "@/lib/image-framing";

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

function readAboutStats(settings: Settings): [string, string][] {
  const value = settings.about_stats;
  if (!Array.isArray(value)) return [];
  return value.map((stat): [string, string] => Array.isArray(stat)
    ? [String(stat[0] ?? ""), String(stat[1] ?? "")]
    : ["", ""]);
}

function readAboutFeatures(settings: Settings): AboutFeature[] {
  const value = settings.about_features;
  if (!Array.isArray(value)) return [];
  return value.map((item): AboutFeature => {
    const feature = item && typeof item === "object" ? item as Record<string, unknown> : {};
    const description = feature.description;
    const icon = feature.icon === "camera" || feature.icon === "rocket" ? feature.icon : "layers";
    return {
      title: String(feature.title ?? ""),
      description: Array.isArray(description)
        ? description.map(String).join("\n")
        : String(description ?? ""),
      image: String(feature.image ?? ""),
      alt: String(feature.alt ?? ""),
      icon,
      image_frame: parseProjectImageFrame(feature.image_frame)
    };
  });
}

function ImageField({
  name,
  label,
  value,
  frame,
  aspectRatio = 16 / 9,
  onChange,
  onFrameChange
}: {
  name: string;
  label: string;
  value: string;
  frame: ProjectImageFrame | null;
  aspectRatio?: number;
  onChange: (value: string) => void;
  onFrameChange: (frame: ProjectImageFrame | null) => void;
}) {
  const supabase = createClient();
  const [broken, setBroken] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [frameEditorOpen, setFrameEditorOpen] = useState(false);
  const [uploadError, setUploadError] = useState("");

  async function upload(file?: File) {
    if (!file) return;
    setUploading(true);
    setUploadError("");
    const path = `settings/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "-")}`;
    try {
      const { error } = await supabase.storage.from("media").upload(path, file);
      if (error) {
        setUploadError(error.message);
        return;
      }
      const url = supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
      onChange(url);
      onFrameChange(null);
      setBroken(false);
    } finally {
      setUploading(false);
    }
  }

  return (
    <>
    {cropFile && (
      <ImageCropperModal
        file={cropFile}
        aspect={aspectRatio}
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
        <div className={`admin-settings-image-preview${broken ? " broken" : ""}`} style={{ aspectRatio: String(aspectRatio) }}>
          {!broken ? (
            <ImageFrame
              src={value}
              alt=""
              frame={frame}
              fallbackObjectPosition="center"
              className="relative block h-full w-full overflow-hidden"
              sizes="400px"
              onError={() => setBroken(true)}
            />
          ) : <span>Image unavailable</span>}
        </div>
      )}
        <button type="button" className="admin-image-frame-open" disabled={!value} onClick={() => setFrameEditorOpen(true)}>
          Adjust image frame
        </button>
        {uploadError && <p className="admin-image-frame-error" role="alert">{uploadError}</p>}
      <label className="admin-settings-upload">
        <input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) setCropFile(file); }} />
        {uploading ? "Uploading…" : "Upload image"}
      </label>
        {frameEditorOpen && (
          <ProjectImageFrameEditor
            sourceUrl={value}
            frame={frame}
            imageKind="content"
            aspectRatio={aspectRatio}
            fallbackObjectPosition="center"
            onSave={(nextFrame) => {
              onFrameChange(nextFrame);
              setFrameEditorOpen(false);
            }}
            onCancel={() => setFrameEditorOpen(false)}
          />
        )}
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
  const [contentImageFrames, setContentImageFrames] = useState<ProjectImageFrameMap>(
    () => parseProjectImageFrameMap(settings.content_image_frames) ?? {}
  );
  const [values, setValues] = useState<Record<string, string>>(() => ({
    hero_image_url: text(settings, "hero_image_url"),
    work_image_url: text(settings, "work_image_url"),
    services_image_url: text(settings, "services_image_url"),
    about_image_url: text(settings, "about_image_url"),
    about_story_image_url: text(settings, "about_story_image_url") || text(settings, "about_image_url"),
    contact_image_url: text(settings, "contact_image_url")
  }));
  const [aboutStats, setAboutStats] = useState<[string, string][]>(() => readAboutStats(settings));
  const [aboutFeatures, setAboutFeatures] = useState<AboutFeature[]>(() => readAboutFeatures(settings));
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
    const guardInternalNavigation = (event: MouseEvent) => {
      if (formRef.current?.dataset.dirty !== "true" || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link) return;
      const destination = new URL(link.href, window.location.href);
      if (destination.href === window.location.href || destination.origin !== window.location.origin) return;
      if (!window.confirm("You have unsaved settings. Leave this page without saving?")) {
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
      about_story_image_url: text(settings, "about_story_image_url") || text(settings, "about_image_url"),
      contact_image_url: text(settings, "contact_image_url")
    });
    setAboutStats(readAboutStats(settings));
    setAboutFeatures(readAboutFeatures(settings));
    setContentImageFrames(parseProjectImageFrameMap(settings.content_image_frames) ?? {});
  }, [settings, statusType]);

  function markDirty() {
    if (formRef.current) formRef.current.dataset.dirty = "true";
  }

  function updateAboutFeature(index: number, patch: Partial<AboutFeature>) {
    setAboutFeatures((current) => current.map((feature, featureIndex) => (
      featureIndex === index ? { ...feature, ...patch } : feature
    )));
  }

  function updateImageFrame(name: string, frame: ProjectImageFrame | null) {
    markDirty();
    setContentImageFrames((current) => ({ ...current, [name]: frame }));
  }

  function validateJson(form: HTMLFormElement) {
    const next: Record<string, string> = {};
    for (const name of ["navigation_labels"]) {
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
        <input type="hidden" name="content_image_frames" value={JSON.stringify(contentImageFrames)} />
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

        <details className="admin-settings-card admin-settings-category" open>
          <summary><strong>General</strong><span>Company identity and contact information</span></summary>
          <div className="admin-settings-grid">
            <label><span>Logo text</span><input name="logo_text" defaultValue={text(settings, "logo_text", "VAM")} /></label>
            <label><span>Company name</span><input name="company_name" defaultValue={text(settings, "company_name", "VAM")} /></label>
            <label><span>Contact email</span><input type="email" name="contact_email" defaultValue={text(settings, "contact_email")} /></label>
            <label><span>Contact phone</span><input name="contact_phone" defaultValue={text(settings, "contact_phone")} /></label>
            <label><span>Booking email</span><input type="email" name="booking_email" defaultValue={text(settings, "booking_email")} /></label>
            <label><span>Footer text</span><input name="footer_text" defaultValue={text(settings, "footer_text")} /></label>
          </div>
        </details>

        <details className="admin-settings-card admin-settings-category">
          <summary><strong>Homepage</strong><span>Homepage hero copy, image and call to action</span></summary>
          <div className="admin-settings-grid">
            <label><span>Hero eyebrow</span><input name="hero_eyebrow" defaultValue={text(settings, "hero_eyebrow")} /></label>
            <label><span>Hero CTA text</span><input name="hero_cta_text" defaultValue={text(settings, "hero_cta_text")} /></label>
            <label className="full"><span>Homepage headline</span><input name="hero_headline" defaultValue={text(settings, "hero_headline")} /></label>
            <label className="full"><span>Homepage description</span><textarea name="hero_description" rows={4} defaultValue={text(settings, "hero_description")} /></label>
            <ImageField
              name="hero_image_url"
              label="Homepage hero image"
              value={values.hero_image_url}
              frame={contentImageFrames.hero_image_url ?? null}
              aspectRatio={2.8}
              onChange={(value) => {
                setValues((current) => ({ ...current, hero_image_url: value }));
                updateImageFrame("hero_image_url", null);
              }}
              onFrameChange={(frame) => updateImageFrame("hero_image_url", frame)}
            />
            <label><span>Homepage CTA URL</span><input name="hero_cta_url" defaultValue={text(settings, "hero_cta_url")} /></label>
          </div>
        </details>

        <details className="admin-settings-card admin-settings-category">
          <summary><strong>Page Hero Content</strong><span>Work, Services, About and Contact page content</span></summary>
          <div className="admin-settings-page-heroes">
            {pageHeroes.map(([label, key]) => (
              <details key={key} open={key === "work"}>
                <summary>{label}</summary>
                <div className="admin-settings-grid">
                  <label><span>Eyebrow</span><input name={`${key}_eyebrow`} defaultValue={text(settings, `${key}_eyebrow`)} /></label>
                  <ImageField
                    name={`${key}_image_url`}
                    label={key === "about" ? "About hero image" : "Image"}
                    value={values[`${key}_image_url`] ?? ""}
                    frame={contentImageFrames[`${key}_image_url`] ?? null}
                    aspectRatio={2.8}
                    onChange={(value) => {
                      setValues((current) => ({ ...current, [`${key}_image_url`]: value }));
                      updateImageFrame(`${key}_image_url`, null);
                    }}
                    onFrameChange={(frame) => updateImageFrame(`${key}_image_url`, frame)}
                  />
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
                      <ImageField
                        name="about_story_image_url"
                        label="Our Story image"
                        value={values.about_story_image_url}
                        frame={contentImageFrames.about_story_image_url ?? null}
                        aspectRatio={2}
                        onChange={(value) => {
                          setValues((current) => ({ ...current, about_story_image_url: value }));
                          updateImageFrame("about_story_image_url", null);
                        }}
                        onFrameChange={(frame) => updateImageFrame("about_story_image_url", frame)}
                      />
                      <div className="admin-settings-about-features full">
                        <div>
                          <h3>About page feature cards</h3>
                          <p>Edit the cards displayed below the Our Story section.</p>
                        </div>
                        <input type="hidden" name="about_features" value={JSON.stringify(aboutFeatures)} />
                        <div className="admin-settings-about-feature-grid">
                          {aboutFeatures.map((feature, index) => (
                            <div className="admin-settings-about-feature" key={`about-feature-${index}`}>
                              <h4>Feature {index + 1}</h4>
                              <div className="admin-settings-grid">
                                <label className="full">
                                  <span>Title</span>
                                  <input
                                    value={feature.title}
                                    onChange={(event) => updateAboutFeature(index, { title: event.target.value })}
                                  />
                                </label>
                                <label className="full">
                                  <span>Description</span>
                                  <textarea
                                    rows={3}
                                    value={feature.description}
                                    onChange={(event) => updateAboutFeature(index, { description: event.target.value })}
                                  />
                                </label>
                                <label>
                                  <span>Icon</span>
                                  <select
                                    value={feature.icon}
                                    onChange={(event) => {
                                      const icon = event.currentTarget.value;
                                      if (icon === "layers" || icon === "camera" || icon === "rocket") {
                                        updateAboutFeature(index, { icon });
                                      }
                                    }}
                                  >
                                    <option value="layers">Layers</option>
                                    <option value="camera">Camera</option>
                                    <option value="rocket">Rocket</option>
                                  </select>
                                </label>
                                <label>
                                  <span>Image description</span>
                                  <input
                                    value={feature.alt}
                                    onChange={(event) => updateAboutFeature(index, { alt: event.target.value })}
                                  />
                                </label>
                                <ImageField
                                  name={`about_feature_${index}_image`}
                                  label="Feature image"
                                  value={feature.image}
                                  frame={feature.image_frame ?? null}
                                  aspectRatio={1.9}
                                  onChange={(image) => updateAboutFeature(index, { image, image_frame: null })}
                                  onFrameChange={(image_frame) => {
                                    markDirty();
                                    updateAboutFeature(index, { image_frame });
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="admin-settings-about-stats full">
                        <div>
                          <h3>About page statistics</h3>
                          <p>Edit the four numbers and labels shown in the About story card.</p>
                        </div>
                        <input type="hidden" name="about_stats" value={JSON.stringify(aboutStats)} />
                        <div className="admin-settings-about-stats-grid">
                          {aboutStats.map(([number, label], index) => (
                            <div className="admin-settings-about-stat" key={`about-stat-${index}`}>
                              <strong>Statistic {index + 1}</strong>
                              <div className="admin-settings-grid">
                                <label>
                                  <span>Number</span>
                                  <input
                                    value={number}
                                    onChange={(event) => setAboutStats((current) => current.map((stat, statIndex): [string, string] => (
                                      statIndex === index ? [event.target.value, stat[1]] : stat
                                    )))}
                                  />
                                </label>
                                <label>
                                  <span>Label</span>
                                  <input
                                    value={label}
                                    onChange={(event) => setAboutStats((current) => current.map((stat, statIndex): [string, string] => (
                                      statIndex === index ? [stat[0], event.target.value] : stat
                                    )))}
                                  />
                                </label>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </details>
            ))}
          </div>
        </details>

        <details className="admin-settings-card admin-settings-category">
          <summary><strong>Contact &amp; Location</strong><span>Address and business hours</span></summary>
          <div className="admin-settings-grid">
            <label><span>Address line 1</span><input name="address_line1" defaultValue={text(settings, "address_line1")} /></label>
            <label><span>Address line 2</span><input name="address_line2" defaultValue={text(settings, "address_line2")} /></label>
            <label><span>Country</span><input name="country" defaultValue={text(settings, "country")} /></label>
            <label><span>Business-hours days</span><input name="hours_days" defaultValue={text(settings, "hours_days")} /></label>
            <label className="full"><span>Business-hours time</span><input name="hours_time" defaultValue={text(settings, "hours_time")} /></label>
          </div>
        </details>

        <details className="admin-settings-card admin-settings-category">
          <summary><strong>Social Links</strong><span>Public social profile URLs</span></summary>
          <div className="admin-settings-grid">
            <label><span>Instagram URL</span><input name="instagram" defaultValue={text(social, "instagram")} /></label>
            <label><span>LinkedIn URL</span><input name="linkedin" defaultValue={text(social, "linkedin")} /></label>
            <label><span>X URL</span><input name="x" defaultValue={text(social, "x")} /></label>
          </div>
        </details>

        <details className="admin-settings-card admin-settings-category">
          <summary><strong>SEO</strong><span>Page title and search description</span></summary>
          <div className="admin-settings-grid">
            <label className="full"><span>SEO title</span><input name="seo_title" defaultValue={text(settings, "seo_title")} /></label>
            <label className="full"><span>SEO description</span><textarea name="seo_description" rows={3} defaultValue={text(settings, "seo_description")} /></label>
          </div>
        </details>

        <details className="admin-settings-card admin-settings-category">
          <summary><strong>Advanced</strong><span>Navigation configuration and structured content</span></summary>
          {[
            ["navigation_labels", "Navigation labels", {}, 5]
          ].map(([name, label, fallback, rows]) => (
            <label className="admin-settings-json full" key={String(name)}>
              <span>{String(label)} (JSON)</span>
              <textarea name={String(name)} rows={Number(rows)} defaultValue={jsonText(settings, String(name), fallback)} onChange={() => setJsonErrors((current) => ({ ...current, [String(name)]: "" }))} />
              {jsonErrors[String(name)] && <small>{jsonErrors[String(name)]}</small>}
            </label>
          ))}
        </details>

        <div className="admin-settings-footer">
          <button type="submit" disabled={submitting} className="admin-settings-save">{submitting ? "Saving…" : "Save Changes"}</button>
        </div>
      </form>
    </div>
  );
}
