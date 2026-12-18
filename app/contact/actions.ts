"use server";

import { createClient } from "@/lib/supabase/server";

export type InquiryActionState = {
  ok: boolean;
  message: string;
  demo: boolean;
  errors?: {
    name?: string;
    email?: string;
    project_type?: string;
    brief?: string;
  };
};

export async function submitInquiry(
  _previousState: InquiryActionState,
  formData: FormData
): Promise<InquiryActionState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const company = String(formData.get("company") ?? "").trim();
  const projectType = String(formData.get("project_type") ?? "").trim();
  const brief = String(formData.get("brief") ?? "").trim();

  if (!name || !email || !projectType || !brief) {
    return {
      ok: false,
      demo: false,
      message: "Please complete all required fields.",
      errors: {
        name: name ? undefined : "Please enter your name.",
        email: email ? undefined : "Please enter your email.",
        project_type: projectType ? undefined : "Please select a project type.",
        brief: brief ? undefined : "Please tell us about your project."
      }
    };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      ok: false,
      demo: false,
      message: "Please enter a valid email address.",
      errors: { email: "Please enter a valid email address." }
    };
  }

  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const supabase = await createClient();
    const { error } = await supabase.from("inquiries").insert({
      name,
      email,
      company: company || null,
      project_type: projectType,
      brief,
      status: "new"
    });
    if (error) {
      return {
        ok: false,
        demo: false,
        message: "Your inquiry could not be submitted. Please try again."
      };
    }
    return {
      ok: true,
      demo: false,
      message: "Inquiry submitted successfully."
    };
  }
  return {
    ok: true,
    demo: true,
    message: "Demo inquiry received. This site is not configured to deliver inquiries yet."
  };
}
