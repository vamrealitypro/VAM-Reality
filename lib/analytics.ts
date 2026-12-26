export type AnalyticsEventName =
  | "generate_lead"
  | "contact_click"
  | "whatsapp_click"
  | "view_item"
  | "file_download";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    vamSetAnalyticsConsent?: (granted: boolean) => void;
  }
}

export function trackAnalyticsEvent(
  name: AnalyticsEventName,
  parameters: Record<string, string | number | boolean>
) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, parameters);
}

export function setAnalyticsConsent(granted: boolean) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(
      "vam_analytics_consent",
      granted ? "granted" : "denied"
    );
  } catch {
    // Consent can still be applied for this page when storage is unavailable.
  }

  window.gtag?.("consent", "update", {
    analytics_storage: granted ? "granted" : "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied"
  });
  window.dispatchEvent(
    new CustomEvent("vam:analytics-consent", {
      detail: granted
    })
  );
}
