import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProjectEditor } from "@/components/ProjectEditor";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
  if (error) {
    console.error(`Failed to load admin project "${id}":`, error.message);
    throw new Error("The project editor could not be loaded.");
  }
  if (!data) notFound();
  return (
    <ProjectEditor project={data} />
  );
}
