import Link from "next/link";
import { signOut } from "@/app/admin/actions";

const links = [
  ["Dashboard", "/admin"],
  ["Projects", "/admin/projects"],
  ["Services", "/admin/services"],
  ["Media Library", "/admin/media"],
  ["Inquiries", "/admin/inquiries"],
  ["Website Settings", "/admin/settings"]
] as const;

export function AdminSidebar() {
  return (
    <aside className="flex min-h-screen w-[240px] flex-col bg-navy p-5 text-white">
      <Link href="/admin" className="text-2xl font-semibold tracking-[-0.08em]">VAM Admin</Link>
      <nav className="mt-10 grid gap-2">
        {links.map(([label, href]) => (
          <Link key={href} href={href} className="rounded-lg px-4 py-3 text-sm text-white/75 hover:bg-white/10 hover:text-white">
            {label}
          </Link>
        ))}
      </nav>
      <form action={signOut} className="mt-auto">
        <button type="submit" className="w-full rounded-lg border border-white/20 px-4 py-3 text-sm">Sign out</button>
      </form>
    </aside>
  );
}
