"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  readConsentPreferences,
  setAnalyticsConsent,
  trackAnalyticsEvent
} from "@/lib/analytics";

const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

function isPublicRoute(pathname: string) {
  return !pathname.startsWith("/admin");
}

function initializeGtagQueue() {
  if (typeof window.gtag === "function" && Array.isArray(window.dataLayer)) {
    return;
  }

  window.dataLayer = [];
  window.gtag = function gtag() {
    window.dataLayer?.push(arguments);
  };
  window.gtag("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied"
  });
}

export function GoogleAnalytics() {
  const pathname = usePathname();
  const [consentGranted, setConsentGranted] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const lastPageView = useRef("");

  const publicRoute =
    process.env.NODE_ENV === "production" &&
    Boolean(measurementId) &&
    isPublicRoute(pathname);

  const loadGaScript = useCallback(() => {
    if (!measurementId || window.vamAnalyticsConsentGranted !== true) return;

    initializeGtagQueue();

    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-vam-ga="true"]'
    );
    if (existing) {
      if (existing.dataset.loaded === "true") setScriptLoaded(true);
      return;
    }

    window[`ga-disable-${measurementId}`] = false;
    const gtag = window.gtag;
    if (typeof gtag !== "function") return;
    gtag("js", new Date());
    gtag("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    gtag("config", measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    script.dataset.vamGa = "true";
    script.onload = () => {
      script.dataset.loaded = "true";
      setScriptLoaded(true);
    };
    script.onerror = () => {
      script.remove();
      console.error("Google Analytics could not be loaded.");
    };
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (!publicRoute) {
      setConsentGranted(false);
      setScriptLoaded(false);
      return;
    }

    initializeGtagQueue();

    const storedPreferences = readConsentPreferences();
    window.vamAnalyticsConsentGranted = storedPreferences.analytics;
    setConsentGranted(storedPreferences.analytics);
    if (storedPreferences.analytics) loadGaScript();

    const applyConsent = (granted: boolean) => {
      window.vamAnalyticsConsentGranted = granted;
      setConsentGranted(granted);
      if (!granted) {
        window.gtag?.("consent", "update", {
          analytics_storage: "denied",
          ad_storage: "denied",
          ad_user_data: "denied",
          ad_personalization: "denied"
        });
        if (measurementId) window[`ga-disable-${measurementId}`] = true;
        setScriptLoaded(false);
        document
          .querySelectorAll<HTMLScriptElement>('script[data-vam-ga="true"]')
          .forEach((script) => script.remove());
        window.gtag = undefined;
        window.dataLayer = [];
        lastPageView.current = "";
      } else {
        loadGaScript();
      }
    };

    const handleConsentEvent = (event: Event) => {
      applyConsent((event as CustomEvent<boolean>).detail === true);
    };

    window.vamSetAnalyticsConsent = (granted: boolean) => {
      setAnalyticsConsent(granted);
    };
    window.addEventListener("vam:analytics-consent", handleConsentEvent);

    return () => {
      window.removeEventListener("vam:analytics-consent", handleConsentEvent);
      delete window.vamSetAnalyticsConsent;
      delete window.vamAnalyticsConsentGranted;
      if (measurementId) {
        window.gtag?.("consent", "update", {
          analytics_storage: "denied",
          ad_storage: "denied",
          ad_user_data: "denied",
          ad_personalization: "denied"
        });
        window[`ga-disable-${measurementId}`] = true;
      }
      document
        .querySelectorAll<HTMLScriptElement>('script[data-vam-ga="true"]')
        .forEach((script) => script.remove());
      window.gtag = undefined;
      window.dataLayer = [];
      lastPageView.current = "";
    };
  }, [loadGaScript, publicRoute]);

  useEffect(() => {
    if (!publicRoute || !scriptLoaded || !measurementId) return;

    if (!consentGranted || window.vamAnalyticsConsentGranted !== true) return;

    const pageKey = pathname;
    if (lastPageView.current === pageKey) return;
    lastPageView.current = pageKey;

    trackAnalyticsEvent("page_view", {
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

  return null;
}
