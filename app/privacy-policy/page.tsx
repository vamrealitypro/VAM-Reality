import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: { absolute: "Privacy Policy Draft | VAM Reality" },
  description: "A private draft of the VAM Reality privacy and cookie policy.",
  robots: { index: false, follow: false }
};

const draftSections = [
  {
    title: "Information collected through inquiries",
    paragraphs: [
      "The project inquiry form collects a name, email address, project type and brief. Company is optional. The application stores those fields with an inquiry status and creation time in Supabase so the team can review and respond to requests.",
      "The form also asks the visitor's browser to open a prefilled email draft. This repository does not implement server-side email delivery."
    ]
  },
  {
    title: "Website analytics",
    paragraphs: [
      "The site integrates Google Analytics 4. In this implementation, the Google tag is loaded only after a visitor accepts optional analytics. The tracked events include page views, project views, contact-link clicks, WhatsApp clicks, file downloads and successful inquiry submissions.",
      "Analytics events may include the page path and title, project identifier or title, link method, download filename or inquiry method. The client must confirm the Google Analytics property settings, provider terms and applicable transfer disclosures before publication."
    ]
  },
  {
    title: "Cookies and browser storage",
    paragraphs: [
      "The site stores the visitor's analytics choice in browser local storage under vam_cookie_consent. It also reads a legacy preference key named vam_analytics_consent.",
      "Google Analytics may use its own analytics cookies after consent. Supabase authentication uses session cookies for admin sign-in. The exact cookie names and lifetimes depend on the deployed provider configuration and must be confirmed before publication."
    ]
  },
  {
    title: "Storage and retention",
    paragraphs: [
      "Inquiry, website content and administrator profile data are stored through Supabase. Administrators can delete inquiries through the admin interface. The application does not define an automatic inquiry-retention period or deletion schedule.",
      "The client must confirm the Supabase project region, retention period, deletion process and any applicable provider agreements. No retention duration is asserted in this draft."
    ]
  },
  {
    title: "Administrator information",
    paragraphs: [
      "Administrator sign-in uses Supabase Auth. The application keeps a profile identifier, email address and role for authorization. This information is used to provide and protect the admin interface."
    ]
  },
  {
    title: "Privacy requests and contact",
    paragraphs: [
      "The applicable privacy rights, request process, response periods and regulator information depend on the legal entity and jurisdictions that apply. Those details have not been provided and must be approved by the client or its legal adviser.",
      "The website's displayed contact details are not expressly designated as a privacy-request contact. Confirm the responsible legal entity, postal address and privacy contact before this notice is published."
    ]
  }
];

export default async function PrivacyPolicyDraftPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  await connection();

  return (
    <>
      <Header />
      <main className="container mx-auto max-w-5xl px-4 pb-20 pt-12 md:pt-20">
        <div className="mb-8 rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">
          <strong>Internal draft, not approved for publication.</strong>{" "}
          This page is available only in local development. Production requests
          return not found. Client and legal review is required before release.
        </div>

        <header className="mb-10 max-w-3xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-blue">
            VAM Reality
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-navy md:text-5xl">
            Privacy and Cookie Policy
          </h1>
          <p className="mt-5 leading-7 text-secondary">
            Draft date: pending client approval. This draft describes the
            current website implementation and highlights details that still
            require confirmation.
          </p>
        </header>

        <div className="space-y-5">
          <section className="rounded-[15px] border border-border bg-white p-6 shadow-[0_4px_18px_rgba(11,19,32,0.06)] md:p-8">
            <h2 className="text-xl font-semibold text-navy">Responsible organization</h2>
            <p className="mt-3 leading-7 text-secondary">
              VAM Reality is the website brand. Its legal entity name,
              registered address, governing jurisdiction and approved privacy
              contact have not been confirmed.
            </p>
          </section>

          {draftSections.map((section) => (
            <section
              key={section.title}
              className="rounded-[15px] border border-border bg-white p-6 shadow-[0_4px_18px_rgba(11,19,32,0.06)] md:p-8"
            >
              <h2 className="text-xl font-semibold text-navy">{section.title}</h2>
              <div className="mt-3 space-y-3 leading-7 text-secondary">
                {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
            </section>
          ))}

          <section className="rounded-[15px] border border-border bg-white p-6 shadow-[0_4px_18px_rgba(11,19,32,0.06)] md:p-8">
            <h2 className="text-xl font-semibold text-navy">Items requiring approval</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-secondary">
              <li>Legal entity, address, jurisdiction and privacy contact.</li>
              <li>Inquiry retention duration and deletion schedule.</li>
              <li>Supabase region, Google Analytics settings and provider terms.</li>
              <li>Applicable user rights, request process and response periods.</li>
              <li>Final wording and effective date approved by the client.</li>
            </ul>
          </section>
        </div>
      </main>
      <footer className="site-footer">
        <div className="container site-footer-inner">
          <p>VAM Reality. Internal policy draft.</p>
        </div>
      </footer>
    </>
  );
}
