"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ImageCropperModal } from "@/components/ImageCropperModal";

type MediaItem = {
  id: string;
  path: string;
  public_url: string;
  alt_text: string;
  size_bytes: number;
};

export function MediaLibrary() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const supabase = createClient();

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
    setMessage("Uploading...");
    const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "-")}`;
    const { error: uploadError } = await supabase.storage.from("media").upload(path, file);
    if (uploadError) {
      setMessage(uploadError.message);
      return;
    }
    const { data: urlData } = supabase.storage.from("media").getPublicUrl(path);
    await supabase.from("media").insert({
      path,
      public_url: urlData.publicUrl,
      alt_text: file.name,
      size_bytes: file.size
    });
    setMessage("Upload complete.");
    load();
  }

  async function remove(item: MediaItem) {
    if (!window.confirm("Delete this media file?")) return;
    await supabase.storage.from("media").remove([item.path]);
    await supabase.from("media").delete().eq("id", item.id);
    load();
  }

  const visible = items.filter((item) => item.path.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
    {cropFile && (
      <ImageCropperModal file={cropFile} aspect={4 / 3} onCancel={() => setCropFile(null)} onApply={(file) => { setCropFile(null); void upload(file); }} />
    )}
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue">Assets</p><h1 className="mt-2 text-3xl font-semibold">Media Library</h1></div>
        <label className="cursor-pointer rounded-[12px] bg-blue px-5 py-3 text-sm font-semibold text-white">Upload image<input type="file" accept="image/*" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) setCropFile(file); }} /></label>
      </div>
      {message && <p className="mt-5 text-sm text-secondary">{message}</p>}
      <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search media..." className="mt-8 w-full rounded-lg border border-border bg-white px-4 py-3" />
      {loading ? (
        <p className="mt-6 text-sm text-secondary" role="status" aria-live="polite">Loading media…</p>
      ) : loadError ? (
        <section className="mt-6 rounded-[14px] border border-red-200 bg-white p-6" role="alert">
          <h2 className="font-semibold">Media could not be loaded</h2>
          <p className="mt-2 text-sm text-secondary">Check the connection and permissions, then retry.</p>
          <button type="button" className="route-retry-button mt-4" onClick={() => void load()}>Retry loading media</button>
        </section>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {visible.map((item) => (
              <article key={item.id} className="rounded-[14px] border border-border bg-white p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.public_url} alt={item.alt_text} className="h-40 w-full rounded-lg object-cover" />
                <input defaultValue={item.alt_text} onBlur={(event) => supabase.from("media").update({ alt_text: event.target.value }).eq("id", item.id)} className="mt-3 w-full rounded-lg border border-border px-3 py-2 text-sm" />
                <div className="mt-3 flex justify-between text-xs text-secondary"><span>{Math.ceil(item.size_bytes / 1024)} KB</span><button type="button" onClick={() => remove(item)} className="text-red-600">Delete</button></div>
              </article>
            ))}
          </div>
          {visible.length === 0 && <p className="mt-8 rounded-[14px] border border-border bg-white p-8 text-sm text-secondary">No media found.</p>}
        </>
      )}
    </div>
    </>
  );
}
