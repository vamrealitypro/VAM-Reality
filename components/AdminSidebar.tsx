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
    <>
      <aside className="hidden min-h-screen w-[240px] shrink-0 flex-col bg-navy p-5 text-white md:flex">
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

      <header className="sticky top-0 z-40 flex items-center justify-between bg-navy px-4 py-3 text-white md:hidden">
        <Link href="/admin" className="text-lg font-semibold">VAM Admin</Link>
        <details className="relative">
          <summary className="cursor-pointer list-none rounded-lg border border-white/20 px-3 py-2 text-sm">Menu</summary>
          <div className="absolute right-0 top-[calc(100%+8px)] w-[240px] rounded-xl border border-white/10 bg-navy p-3 shadow-xl">
            <nav className="grid gap-1">
              {links.map(([label, href]) => (
                <Link key={href} href={href} className="rounded-lg px-3 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-white">{label}</Link>
              ))}
            </nav>
            <form action={signOut} className="mt-3 border-t border-white/10 pt-3">
              <button type="submit" className="w-full rounded-lg border border-white/20 px-3 py-2 text-sm">Sign out</button>
            </form>
          </div>
        </details>
      </header>
    </>
  );
}
