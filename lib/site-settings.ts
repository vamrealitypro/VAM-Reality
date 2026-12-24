import { createPublicClient } from "@/lib/supabase/public";
import {
  parseProjectImageFrame,
  parseProjectImageFrameMap,
  type ProjectImageFrame,
  type ProjectImageFrameMap
} from "@/lib/image-framing";

export type AboutFeature = {
  title: string;
  description: string;
  image: string;
  alt: string;
  icon: "layers" | "camera" | "rocket";
  image_frame?: ProjectImageFrame | null;
};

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
  content_image_frames: {} as ProjectImageFrameMap,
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
  about_story_image_url: "",
  about_story_title: "Driven by Creativity. Powered by Technology.",
  about_story_body: "VAM brings together creative design, innovative technology and technical expertise to deliver unforgettable experiences.",
  about_stats: [
    ["5+", "YEARS OF EXPERIENCE"],
    ["10+", "PROJECTS DELIVERED"],
    ["2+", "GLOBAL BRANDS"],
    ["20+", "MARKETS"]
  ] as [string, string][],
  about_features: [
    {
      title: "One Stop Shop",
      description: "Integrated creative and technical solutions, from concept to on-site execution.",
      image: "/assets/project-1.jpg",
      alt: "Blue-lit concert stage with a circular LED installation",
      icon: "layers"
    },
    {
      title: "Remote Production",
      description: "Connecting creative teams and technology to deliver seamless production from anywhere.",
      image: "/assets/work-intro-media.jpg",
      alt: "Live event stage with production screens and blue lighting",
      icon: "camera"
    },
    {
      title: "Leading Edge Projects",
      description: "Immersive experiences brought to life through innovative technology and precision execution.",
      image: "/assets/project-2.jpg",
      alt: "Historic building illuminated with blue projection mapping",
      icon: "rocket"
    }
  ] as AboutFeature[],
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
  const loadSettings = () =>
    supabase
      .from("website_settings")
      .select("*")
      .eq("id", "website")
      .abortSignal(AbortSignal.timeout(8000))
      .maybeSingle();
  const { data, error } = await loadSettings();
  if (error) {
    if (error.code === "" && /(?:fetch failed|failed to fetch|aborted)/i.test(error.message)) {
      console.warn("Supabase is temporarily unreachable; default website settings will be used:", error.message);
      return defaultSiteSettings;
    }
    console.error("Failed to load website settings from Supabase:", error.message);
    throw new Error("Website settings could not be loaded.");
  }
  if (!data) return defaultSiteSettings;

  const nonEmptyData = Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== null)
  );
  const contentImageFrames = parseProjectImageFrameMap(data.content_image_frames);
  if (data.content_image_frames && !contentImageFrames) {
    console.error("Website image frame metadata is invalid; default framing will be used.");
  }
  const aboutFeatures = Array.isArray(data.about_features) && data.about_features.length > 0
    ? (data.about_features as unknown[]).map((feature: unknown) => {
        if (!feature || typeof feature !== "object") return feature;
        const record = feature as Record<string, unknown>;
        const imageFrame = parseProjectImageFrame(record.image_frame);
        if (record.image_frame != null && !imageFrame) {
          console.error("An About feature image frame is invalid; default framing will be used.");
        }
        return { ...record, image_frame: imageFrame };
      })
    : defaultSiteSettings.about_features;
  return {
    ...defaultSiteSettings,
    ...nonEmptyData,
    content_image_frames: contentImageFrames ?? defaultSiteSettings.content_image_frames,
    about_stats: Array.isArray(data.about_stats) && data.about_stats.length > 0
      ? data.about_stats
      : defaultSiteSettings.about_stats,
    about_features: aboutFeatures,
    navigation_labels: data.navigation_labels && typeof data.navigation_labels === "object"
      ? { ...defaultSiteSettings.navigation_labels, ...data.navigation_labels }
      : defaultSiteSettings.navigation_labels,
    social_links: data.social_links && typeof data.social_links === "object" ? data.social_links : {}
  } as SiteSettings;
}
