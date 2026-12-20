import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProjectEditor } from "@/components/ProjectEditor";

export default async function EditProjectPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const formError = query.error === "frames"
    ? "The image frame data was invalid. Reopen the frame editor and save it again."
    : query.error === "schema"
      ? "Project image-frame support is missing in Supabase. Apply migration 005_project_image_frames.sql and retry."
      : query.error === "permission"
        ? "This account cannot save projects. Confirm it has the admin role in Supabase."
        : query.error
          ? "The project could not be saved. No changes were confirmed."
          : undefined;
  const supabase = await createClient();
  const { data, error } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
  if (error) {
    console.error(`Failed to load admin project "${id}":`, error.message);
    throw new Error("The project editor could not be loaded.");
  }
  if (!data) notFound();
  return (
    <ProjectEditor project={data} formError={formError} />
  );
}
