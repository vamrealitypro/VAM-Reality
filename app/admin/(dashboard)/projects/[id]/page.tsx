import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProjectEditor } from "@/components/ProjectEditor";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return (
    <div>
      <Link href="/admin/projects" className="text-sm font-medium text-blue">← Back to Projects</Link>
      <h1 className="mt-5 text-3xl font-semibold">Edit project</h1>
      <div className="mt-8"><ProjectEditor project={data} /></div>
    </div>
  );
}
