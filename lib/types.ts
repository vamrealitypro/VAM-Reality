import type { ProjectImageFrames } from "@/lib/image-framing";

export type ProjectCategory =
  | "Concerts"
  | "Concert"
  | "Brand & Corporate"
  | "Product Launches"
  | "Corporate Events"
  | "Projection Mapping"
  | "Technical Production"
  | "Installations"
  | "Concert Production"
  | "Immersive Experience"
  | "Full Technical Production";

import type { ProjectImageFrame } from "@/lib/image-framing";

export type Project = {
  id: string;
  title: string;
  slug: string;
  category: ProjectCategory;
  display_category?: string;
  services?: string;
  client: string;
  year: number;
  description: string;
  cover_url: string;
  gallery_urls: string[];
  image_frames?: ProjectImageFrames | null;
  video_url?: string | null;
  featured: boolean;
  status: "draft" | "published";
  created_at?: string;
  updated_at?: string;
  seo_title?: string | null;
  seo_description?: string | null;
};

export type Service = {
  id: string;
  title: string;
  description: string;
  capabilities: string[];
  image_url: string;
  image_frame: ProjectImageFrame | null;
};

export type Inquiry = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  project_type: string;
  brief: string;
  status: "new" | "read" | "contacted" | "closed";
  created_at: string;
};
