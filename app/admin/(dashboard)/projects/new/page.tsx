import { ProjectEditor } from "@/components/ProjectEditor";

export default async function NewProjectPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const formError = error === "frames"
    ? "The image frame data was invalid. Reopen the frame editor and save it again."
    : error === "schema"
      ? "Project image-frame support is missing in Supabase. Apply migration 005_project_image_frames.sql and retry."
      : error === "permission"
        ? "This account cannot save projects. Confirm it has the admin role in Supabase."
        : error
          ? "The project could not be saved. No changes were confirmed."
          : undefined;
  return (
    <ProjectEditor formError={formError} />
  );
}
