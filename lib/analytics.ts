export type AnalyticsEventName =
  | "page_view"
  | "generate_lead"
  | "contact_click"
  | "whatsapp_click"
  | "view_item"
  | "file_download";

export type ConsentPreferences = {
  essential: true;
  analytics: boolean;
  decided: boolean;
};

export const consentStorageKey = "vam_cookie_consent";
export const legacyConsentStorageKey = "vam_analytics_consent";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    vamSetAnalyticsConsent?: (granted: boolean) => void;
    vamAnalyticsConsentGranted?: boolean;
    [key: `ga-disable-${string}`]: boolean;
  }
}

export function trackAnalyticsEvent(
  name: AnalyticsEventName,
  parameters: Record<string, string | number | boolean>
) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  if (window.vamAnalyticsConsentGranted !== true) return;
  window.gtag("event", name, parameters);
}

export function readConsentPreferences(): ConsentPreferences {
  if (typeof window === "undefined") {
    return { essential: true, analytics: false, decided: false };
  }

  try {
    const stored = window.localStorage.getItem(consentStorageKey);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<ConsentPreferences>;
      if (typeof parsed.analytics === "boolean") {
        return {
          essential: true,
          analytics: parsed.analytics,
          decided: parsed.decided === true
        };
      }
    }

    const legacy = window.localStorage.getItem(legacyConsentStorageKey);
    if (legacy === "granted" || legacy === "denied") {
      return {
        essential: true,
        analytics: legacy === "granted",
        decided: true
      };
    }
  } catch {
    // Keep the safe default when storage is unavailable.
  }

  return { essential: true, analytics: false, decided: false };
}

function clearAnalyticsCookies() {
  if (typeof document === "undefined") return;

  const cookieNames = document.cookie
    .split(";")
    .map((cookie) => cookie.trim().split("=")[0])
    .filter((name) => /^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(name));
  const hostname = window.location.hostname;
  const domainParts = hostname.split(".");
  const domains = new Set<string>(["", hostname, `.${hostname}`]);
  if (domainParts.length >= 2) {
    const parentDomain = domainParts.slice(-2).join(".");
    domains.add(parentDomain);
    domains.add(`.${parentDomain}`);
  }

  cookieNames.forEach((name) => {
    domains.forEach((domain) => {
      document.cookie =
        `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/;` +
        `${domain ? ` domain=${domain};` : ""} SameSite=Lax`;
    });
  });
}

export function setAnalyticsConsent(granted: boolean) {
  if (typeof window === "undefined") return;
  window.vamAnalyticsConsentGranted = granted;

  const preferences: ConsentPreferences = {
    essential: true,
    analytics: granted,
    decided: true
  };
  try {
    window.localStorage.setItem(
      consentStorageKey,
      JSON.stringify(preferences)
    );
    window.localStorage.setItem(
      legacyConsentStorageKey,
      granted ? "granted" : "denied"
    );
  } catch {
    // Consent can still be applied for this page when storage is unavailable.
  }

  if (!granted) clearAnalyticsCookies();
  window.dispatchEvent(
    new CustomEvent("vam:analytics-consent", {
      detail: granted
    })
  );
}
