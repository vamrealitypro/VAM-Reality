import { createPublicClient } from "@/lib/supabase/public";
import type { Service } from "@/lib/types";

export async function getServices(): Promise<Service[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.error("Supabase is not configured; public services cannot be loaded.");
    throw new Error("Supabase is not configured for public services.");
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("services")
    .select("id,title,description,capabilities,image_url")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Failed to load public services from Supabase:", error.message);
    throw new Error("Public services could not be loaded.");
  }

  return (data as Service[]) ?? [];
}
