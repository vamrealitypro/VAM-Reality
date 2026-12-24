"use client";

import { deleteProject } from "@/app/admin/actions";

export function DeleteProjectButton({ id, title }: { id: string; title: string }) {
  return (
    <form action={deleteProject} onSubmit={(event) => {
      if (!window.confirm(`Delete "${title}"? This action cannot be undone.`)) event.preventDefault();
    }}>
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600">Delete</button>
    </form>
  );
}
