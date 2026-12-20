import { createPublicClient } from "@/lib/supabase/public";
import { parseProjectImageFrame } from "@/lib/image-framing";
import type { Service } from "@/lib/types";

export async function getServices(): Promise<Service[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.error("Supabase is not configured; public services cannot be loaded.");
    throw new Error("Supabase is not configured for public services.");
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("services")
    .select("id,title,description,capabilities,image_url,image_frame")
    .order("created_at", { ascending: true });

  if (error) {
    if (error.code === "PGRST204" || error.code === "42703") {
      console.error("Service image-frame support is missing in Supabase; apply migration 007_content_image_frames.sql.");
      const legacyResult = await supabase
        .from("services")
        .select("id,title,description,capabilities,image_url")
        .order("created_at", { ascending: true });
      if (legacyResult.error) {
        console.error("Failed to load public services from Supabase:", legacyResult.error.message);
        throw new Error("Public services could not be loaded.");
      }
      return ((legacyResult.data as Omit<Service, "image_frame">[]) ?? []).map((service) => ({
        ...service,
        image_frame: null
      }));
    }
    console.error("Failed to load public services from Supabase:", error.message);
    throw new Error("Public services could not be loaded.");
  }

  return ((data as Service[]) ?? []).map((service) => ({
    ...service,
    image_frame: parseProjectImageFrame(service.image_frame)
  }));
}
