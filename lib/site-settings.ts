import { createPublicClient } from "@/lib/supabase/public";

export const defaultSiteSettings = {
  company_name: "VAM",
  logo_text: "VAM",
  contact_email: "",
  contact_phone: "",
  booking_email: "",
  address_line1: "",
  address_line2: "",
  country: "",
  hours_days: "",
  hours_time: "",
  footer_text: "",
  hero_eyebrow: "",
  hero_headline: "",
  hero_description: "",
  hero_image_url: "",
  hero_cta_text: "",
  hero_cta_url: "",
  work_eyebrow: "",
  work_title: "",
  work_description: "",
  work_image_url: "",
  services_eyebrow: "",
  services_title: "",
  services_description: "",
  services_image_url: "",
  services_section_title: "",
  services_section_description: "",
  about_eyebrow: "",
  about_title: "",
  about_description: "",
  about_image_url: "",
  about_story_title: "",
  about_story_body: "",
  about_stats: [] as [string, string][],
  about_features: [] as unknown[],
  contact_eyebrow: "",
  contact_title: "",
  contact_description: "",
  contact_image_url: "",
  navigation_labels: { work: "Work", services: "Services", about: "About", contact: "Contact" },
  social_links: {}
};

export type SiteSettings = typeof defaultSiteSettings & Record<string, unknown>;

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.error("Supabase is not configured; website settings are unavailable.");
    throw new Error("Supabase is not configured for website settings.");
  }

  const supabase = createPublicClient();
  const { data, error } = await supabase.from("website_settings").select("*").eq("id", "website").maybeSingle();
  if (error) {
    console.error("Failed to load website settings from Supabase:", error.message);
    throw new Error("Website settings could not be loaded.");
  }
  if (!data) return defaultSiteSettings;

  const nonEmptyData = Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== null)
  );
  return {
    ...defaultSiteSettings,
    ...nonEmptyData,
    about_stats: Array.isArray(data.about_stats) ? data.about_stats : defaultSiteSettings.about_stats,
    about_features: Array.isArray(data.about_features) ? data.about_features : defaultSiteSettings.about_features,
    navigation_labels: data.navigation_labels && typeof data.navigation_labels === "object"
      ? { ...defaultSiteSettings.navigation_labels, ...data.navigation_labels }
      : defaultSiteSettings.navigation_labels,
    social_links: data.social_links && typeof data.social_links === "object" ? data.social_links : {}
  } as SiteSettings;
}
