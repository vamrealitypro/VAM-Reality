"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitInquiry, type InquiryActionState } from "@/app/contact/actions";
import { trackAnalyticsEvent } from "@/lib/analytics";

const initialState: InquiryActionState = {
  ok: false,
  message: "",
  demo: false,
  errors: {}
};

const inquiryEmail = "info@vamreality.pro";

type FieldErrors = {
  name?: string;
  email?: string;
  project_type?: string;
  brief?: string;
};

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitInquiry, initialState);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [emailNotice, setEmailNotice] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      setErrors({});
      trackAnalyticsEvent("generate_lead", {
        method: "contact_form"
      });
    }
  }, [state]);

  function validate(form: HTMLFormElement) {
    const data = new FormData(form);
    const nextErrors: FieldErrors = {};
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const projectType = String(data.get("project_type") ?? "").trim();
    const brief = String(data.get("brief") ?? "").trim();

    if (!name) nextErrors.name = "Please enter your name.";
    if (!email) {
      nextErrors.email = "Please enter your email.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!projectType) nextErrors.project_type = "Please select a project type.";
    if (!brief) nextErrors.brief = "Please tell us about your project.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    if (!validate(form)) {
      event.preventDefault();
      return;
    }

    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const company = String(data.get("company") ?? "").trim();
    const projectType = String(data.get("project_type") ?? "").trim();
    const brief = String(data.get("brief") ?? "").trim();
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Company: ${company || "Not provided"}`,
      `Project Type: ${projectType}`,
      "",
      "Project Brief:",
      brief
    ].join("\n");
    const mailto = `mailto:${inquiryEmail}?subject=${encodeURIComponent(
      `New project inquiry: ${projectType}`
    )}&body=${encodeURIComponent(body)}`;

    window.open(mailto, "_blank");
    setEmailNotice(true);
  }

  function clearError(field: keyof FieldErrors) {
    setErrors((current) => ({ ...current, [field]: undefined }));
    setEmailNotice(false);
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      noValidate
      onSubmit={handleSubmit}
      aria-busy={pending}
      className="contact-form"
    >
      <div className="contact-form-grid">
        <label htmlFor="contact-name">
          <span>Name <b>*</b></span>
          <input
            id="contact-name"
            name="name"
            required
            placeholder="Your full name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            onChange={() => clearError("name")}
          />
          {errors.name && <small id="contact-name-error">{errors.name}</small>}
        </label>

        <label htmlFor="contact-email">
          <span>Email <b>*</b></span>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            placeholder="you@company.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            onChange={() => clearError("email")}
          />
          {errors.email && <small id="contact-email-error">{errors.email}</small>}
        </label>

        <label htmlFor="contact-company">
          <span>Company</span>
          <input
            id="contact-company"
            name="company"
            placeholder="Your company or organization"
            onChange={() => setEmailNotice(false)}
          />
        </label>

        <label htmlFor="contact-project-type">
          <span>Project Type <b>*</b></span>
          <select
            id="contact-project-type"
            name="project_type"
            required
            defaultValue=""
            aria-invalid={Boolean(errors.project_type)}
            aria-describedby={errors.project_type ? "contact-project-type-error" : undefined}
            onChange={() => clearError("project_type")}
          >
            <option value="" disabled>Select a project type</option>
            <option>Concert or Live Event</option>
            <option>Corporate Event</option>
            <option>Product Launch</option>
            <option>Projection Mapping</option>
            <option>Technical Production</option>
            <option>Other</option>
          </select>
          {errors.project_type && <small id="contact-project-type-error">{errors.project_type}</small>}
        </label>

        <label htmlFor="contact-brief" className="contact-brief">
          <span>Project Brief <b>*</b></span>
          <textarea
            id="contact-brief"
            name="brief"
            required
            rows={4}
            placeholder="Tell us about your project, including goals, scope, timeline, venue, and other details."
            aria-invalid={Boolean(errors.brief)}
            aria-describedby={errors.brief ? "contact-brief-error" : undefined}
            onChange={() => clearError("brief")}
          />
          {errors.brief && <small id="contact-brief-error">{errors.brief}</small>}
        </label>
      </div>

      <div className="contact-form-status" role="status" aria-live="polite">
        {emailNotice && (
          <p className="contact-success">
            Your email app should open with your inquiry. Send it to{" "}
            <a href={`mailto:${inquiryEmail}`}>{inquiryEmail}</a> to complete your message.
          </p>
        )}
        {state.message && !state.ok && (
          <p className="contact-error">{state.message}</p>
        )}
      </div>

      <button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send Inquiry →"}
      </button>
    </form>
  );
}
