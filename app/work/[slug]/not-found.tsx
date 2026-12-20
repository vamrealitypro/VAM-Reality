import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export default function ProjectNotFound() {
  return (
    <>
      <Header />
      <main className="container route-error-screen">
        <section className="route-error-card">
          <p className="route-error-eyebrow">Project</p>
          <h1>Project not found.</h1>
          <p>This project may have been unpublished or the address may be incorrect.</p>
          <Link
            href="/work"
            className="inline-flex min-h-11 items-center rounded-[10px] bg-blue px-5 text-sm font-semibold text-white transition hover:bg-[#005ca8]"
          >
            Back to Work
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
