import { createClient } from "@/lib/supabase/server";

export const defaultSiteSettings = {
  company_name: "VAM",
  logo_text: "VAM",
  contact_email: "hello@vam.studio",
  contact_phone: "+1 (415) 555-0199",
  booking_email: "projects@vam.studio",
  address_line1: "123 Mission St, Suite 400",
  address_line2: "San Francisco, CA 94105",
  country: "United States",
  hours_days: "Mon – Fri",
  hours_time: "9:00 AM – 6:00 PM (PT)",
  footer_text: "Multimedia Design & Execution Studio",
  hero_eyebrow: "Multimedia Design & Execution Studio",
  hero_headline: "Crafting Digital Memories",
  hero_description: "We create immersive digital experiences, concerts, projection mapping and technical production that move people and amplify brands.",
  hero_image_url: "/assets/hero.jpg",
  hero_cta_text: "View Our Work",
  hero_cta_url: "/work",
  work_eyebrow: "Selected Work",
  work_title: "Immersive Experiences Brought to Life",
  work_description: "A selection of our work across concerts, brand experiences, projection mapping and technical production.",
  work_image_url: "/assets/work-intro-url.png",
  services_eyebrow: "Services",
  services_title: "Multimedia Design and Execution for Immersive Experiences",
  services_description: "A multimedia design and execution studio creating immersive digital experiences, concerts, projection mapping and technical production.",
  services_image_url: "/assets/work-intro-url.png",
  services_section_title: "What We Do",
  services_section_description: "End-to-end creative, content and production services that bring ideas to life at scale.",
  about_eyebrow: "ABOUT VAM",
  about_title: "A Multimedia Design and Execution Studio",
  about_description: "Creating immersive digital experiences, concerts, projection mapping and technical production for world-class brands and live events.",
  about_image_url: "/assets/hero.jpg",
  about_story_title: "About VAM Studio",
  about_story_body: "VAM is a multimedia design and execution studio that brings ideas to life through the fusion of creativity, technology and production excellence. From large-scale concerts and brand experiences to immersive installations and projection mapping, we design, build and deliver end-to-end experiences that move people and amplify stories.",
  about_stats: [
    ["10+", "YEARS OF EXPERIENCE"],
    ["500+", "PROJECTS DELIVERED"],
    ["50+", "GLOBAL BRANDS"],
    ["20+", "MARKETS"]
  ],
  about_features: [
    { title: "One Stop Shop", description: "A fully integrated partner — from creative design and content to production, technology and on-site execution.", image: "/assets/project-3.jpg", alt: "Blue immersive installation with illuminated frames", icon: "layers" },
    { title: "Remote Production", description: "Flexible, high-quality, and collaborative production from anywhere, connecting creative teams, talent and events in real time.", image: "/assets/project-4.jpg", alt: "Live event stage with lighting and audience", icon: "camera" },
    { title: "Leading Edge Projects", description: "Pushing the boundaries of immersive experiences with innovative technology, bold creative and flawless execution.", image: "/assets/project-2.jpg", alt: "Historic venue illuminated with blue projection mapping", icon: "rocket" }
  ],
  contact_eyebrow: "GET IN TOUCH",
  contact_title: "Let's create an immersive experience together.",
  contact_description: "VAM is a multimedia design and execution studio creating immersive digital experiences, concerts, projection mapping and technical production.",
  contact_image_url: "/assets/hero.jpg",
  navigation_labels: { work: "Work", services: "Services", about: "About", contact: "Contact" },
  social_links: {}
};

export type SiteSettings = typeof defaultSiteSettings & Record<string, unknown>;

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return defaultSiteSettings;
  const supabase = await createClient();
  const { data, error } = await supabase.from("website_settings").select("*").eq("id", "website").maybeSingle();
  if (error || !data) return defaultSiteSettings;
  const nonEmptyData = Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== null && value !== "")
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
