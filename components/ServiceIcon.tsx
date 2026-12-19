import type { Service } from "@/lib/types";

type IconName = "creative" | "content" | "technical" | "projection" | "immersive" | "event" | "general";
type IconRule = { name: IconName; title: string[]; details: string[] };

const iconRules: IconRule[] = [
  {
    name: "projection",
    title: ["projection", "mapping", "projector", "laser"],
    details: ["projection", "mapping", "projector", "laser", "architectural media"]
  },
  {
    name: "content",
    title: ["content", "video", "film", "motion", "editing", "graphics", "media"],
    details: ["content", "video", "film", "motion", "editing", "graphics", "visual effects", "post-production"]
  },
  {
    name: "technical",
    title: ["technical", "lighting", "audio", "rigging", "stage", "show control", "engineering", "systems"],
    details: ["technical", "lighting", "audio", "rigging", "stage", "show control", "maintenance", "equipment", "systems design"]
  },
  {
    name: "creative",
    title: ["creative", "concept", "brand", "storytelling", "strategy", "ideation"],
    details: ["creative", "concept", "brand", "storytelling", "storyboard", "design", "visual language"]
  },
  {
    name: "immersive",
    title: ["immersive", "installation", "spatial", "experiential", "interactive"],
    details: ["immersive", "installation", "spatial", "experiential", "interactive"]
  },
  {
    name: "event",
    title: ["event", "concert", "live show"],
    details: ["event production", "concert", "live show", "audience"]
  }
];

function countMatches(text: string, terms: string[]) {
  return terms.reduce((count, term) => count + (text.includes(term) ? 1 : 0), 0);
}

function getIconName(service: Pick<Service, "title" | "description" | "capabilities">): IconName {
  const title = service.title.toLowerCase();
  const details = `${service.description} ${service.capabilities.join(" ")}`.toLowerCase();
  let bestName: IconName = "general";
  let bestScore = 0;

  for (const rule of iconRules) {
    const score =
      countMatches(title, rule.title) * 6 +
      countMatches(details, rule.details) * 2;
    if (score > bestScore) {
      bestName = rule.name;
      bestScore = score;
    }
  }

  return bestName;
}

export function ServiceIcon({ service }: { service: Pick<Service, "title" | "description" | "capabilities"> }) {
  const name = getIconName(service);
  const common = {
    viewBox: "0 0 24 24",
    "aria-hidden": true,
    className: "h-7 w-7 fill-none stroke-current",
    strokeWidth: 1.7
  } as const;

  if (name === "content") {
    return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3V9Z"/></svg>;
  }
  if (name === "technical") {
    return <svg {...common}><path d="M4 7h10M18 7h2M4 17h2M10 17h10M8 4v6M16 14v6"/></svg>;
  }
  if (name === "projection") {
    return <svg {...common}><rect x="3" y="5" width="12" height="10" rx="2"/><path d="m15 8 6-3v10l-6-3M7 19l3-4M13 19l-3-4"/></svg>;
  }
  if (name === "immersive") {
    return <svg {...common}><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></svg>;
  }
  if (name === "event") {
    return <svg {...common}><path d="M9 18V5l11-2v13M9 9l11-2"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>;
  }
  if (name === "creative") {
    return <svg {...common}><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z"/></svg>;
  }
  return <svg {...common}><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9h8M8 13h5"/></svg>;
}