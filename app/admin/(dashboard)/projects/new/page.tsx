import Link from "next/link";
import { ProjectEditor } from "@/components/ProjectEditor";

export default function NewProjectPage() {
  return (
    <div>
      <Link href="/admin/projects" className="text-sm font-medium text-blue">← Back to Projects</Link>
      <h1 className="mt-5 text-3xl font-semibold">Create project</h1>
      <div className="mt-8"><ProjectEditor /></div>
    </div>
  );
}
