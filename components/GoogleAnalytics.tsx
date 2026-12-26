"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { trackAnalyticsEvent } from "@/lib/analytics";

const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const consentStorageKey = "vam_analytics_consent";

function isPublicRoute(pathname: string) {
  return !pathname.startsWith("/admin");
}

export function GoogleAnalytics() {
  const pathname = usePathname();
  const [consentGranted, setConsentGranted] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const configInitialized = useRef(false);
  const lastPageView = useRef("");

  const publicRoute =
    process.env.NODE_ENV === "production" &&
    Boolean(measurementId) &&
    isPublicRoute(pathname);

  useEffect(() => {
    if (!publicRoute) return;

    let storedConsent = "denied";
    try {
      storedConsent =
        window.localStorage.getItem(consentStorageKey) ?? "denied";
    } catch {
      storedConsent = "denied";
    }
    setConsentGranted(storedConsent === "granted");

    const applyConsent = (granted: boolean) => {
      setConsentGranted(granted);
      window.gtag?.("consent", "update", {
        analytics_storage: granted ? "granted" : "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied"
      });
    };

    const handleConsentEvent = (event: Event) => {
      applyConsent((event as CustomEvent<boolean>).detail === true);
    };

    window.vamSetAnalyticsConsent = (granted: boolean) => {
      try {
        window.localStorage.setItem(
          consentStorageKey,
          granted ? "granted" : "denied"
        );
      } catch {
        // The in-memory consent state remains available for this page.
      }
      applyConsent(granted);
    };
    window.addEventListener("vam:analytics-consent", handleConsentEvent);

    return () => {
      window.removeEventListener("vam:analytics-consent", handleConsentEvent);
      delete window.vamSetAnalyticsConsent;
    };
  }, [publicRoute]);

  useEffect(() => {
    if (
      !publicRoute ||
      !consentGranted ||
      !scriptLoaded ||
      !measurementId
    ) return;

    if (!configInitialized.current) {
      window.gtag?.("config", measurementId, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false
      });
      configInitialized.current = true;
    }

    const pageKey = pathname;
    if (lastPageView.current === pageKey) return;
    lastPageView.current = pageKey;

    window.gtag?.("event", "page_view", {
      page_title: document.title,
      page_location: `${window.location.origin}${pathname}`,
      page_path: pathname,
      send_to: measurementId
    });

    const projectMatch = pathname.match(/^\/work\/([^/]+)$/);
    if (projectMatch) {
      trackAnalyticsEvent("view_item", {
        item_id: projectMatch[1],
        item_name: document.title,
        item_category: "portfolio_project"
      });
    }
  }, [consentGranted, pathname, publicRoute, scriptLoaded]);

  useEffect(() => {
    if (!publicRoute) return;

    const handleClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link) return;

      const href = link.getAttribute("href") ?? "";
      const lowerHref = href.toLowerCase();

      if (lowerHref.startsWith("mailto:")) {
        trackAnalyticsEvent("contact_click", { method: "email" });
      } else if (lowerHref.startsWith("tel:")) {
        trackAnalyticsEvent("contact_click", { method: "telephone" });
      } else if (
        lowerHref.includes("wa.me/") ||
        lowerHref.includes("whatsapp.com/")
      ) {
        trackAnalyticsEvent("whatsapp_click", { method: "whatsapp" });
      } else if (
        link.hasAttribute("download") ||
        lowerHref.includes("brochure") ||
        lowerHref.endsWith(".pdf")
      ) {
        trackAnalyticsEvent("file_download", {
          file_name: href.split("/").pop()?.split("?")[0] || "download"
        });
      }
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [publicRoute]);

  if (!publicRoute) return null;

  return (
    <>
      <Script
        id="ga4-consent-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            window.gtag = function(){ window.dataLayer.push(arguments); };
            window.gtag('js', new Date());
            window.gtag('consent', 'default', {
              analytics_storage: 'denied',
              ad_storage: 'denied',
              ad_user_data: 'denied',
              ad_personalization: 'denied',
              wait_for_update: 500
            });
          `
        }}
      />
      {consentGranted && (
        <Script
          id="ga4-script"
          src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
          strategy="afterInteractive"
          onLoad={() => setScriptLoaded(true)}
        />
      )}
    </>
  );
}
