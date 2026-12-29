"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  readConsentPreferences,
  setAnalyticsConsent
} from "@/lib/analytics";

const openPreferencesEvent = "vam:open-cookie-preferences";

function isPublicRoute(pathname: string) {
  return !pathname.startsWith("/admin");
}

export function CookieConsent() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(false);
  const [preferencesVisible, setPreferencesVisible] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  const publicRoute =
    process.env.NODE_ENV === "production" &&
    isPublicRoute(pathname);

  useEffect(() => {
    if (!publicRoute) return;

    const preferences = readConsentPreferences();
    setAnalyticsEnabled(preferences.analytics);
    setBannerVisible(!preferences.decided);
    setReady(true);

    if (preferences.decided) {
      setAnalyticsConsent(preferences.analytics);
    }

    const openPreferences = () => {
      const current = readConsentPreferences();
      setAnalyticsEnabled(current.analytics);
      setBannerVisible(false);
      setPreferencesVisible(true);
    };
    window.addEventListener(openPreferencesEvent, openPreferences);

    return () => {
      window.removeEventListener(openPreferencesEvent, openPreferences);
    };
  }, [publicRoute]);

  useEffect(() => {
    if (!preferencesVisible) return;

    dialogRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPreferencesVisible(false);
        setBannerVisible(!readConsentPreferences().decided);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [preferencesVisible]);

  function saveChoice(analytics: boolean) {
    const wasGranted = readConsentPreferences().analytics;
    setAnalyticsEnabled(analytics);
    setAnalyticsConsent(analytics);
    setBannerVisible(false);
    setPreferencesVisible(false);
    if (wasGranted && !analytics) window.location.reload();
  }

  if (!publicRoute || !ready) return null;

  return (
    <>
      {bannerVisible && (
        <section
          className="vam-cookie-banner"
          aria-labelledby="vam-cookie-consent-title"
          role="region"
        >
          <div className="vam-cookie-copy">
            <h2 id="vam-cookie-consent-title">Cookie choices</h2>
            <p>
              Essential cookies keep the website working. Optional analytics
              cookies help us understand website use and are off until you
              choose to allow them.
            </p>
          </div>
          <div className="vam-cookie-actions">
            <button
              type="button"
              className="vam-cookie-button vam-cookie-primary"
              onClick={() => saveChoice(true)}
            >
              Accept All
            </button>
            <button
              type="button"
              className="vam-cookie-button vam-cookie-secondary"
              onClick={() => saveChoice(false)}
            >
              Reject Optional
            </button>
            <button
              type="button"
              className="vam-cookie-button vam-cookie-text"
              onClick={() => {
                setAnalyticsEnabled(false);
                setBannerVisible(false);
                setPreferencesVisible(true);
              }}
            >
              Manage Preferences
            </button>
          </div>
        </section>
      )}

      {preferencesVisible && (
        <div
          className="vam-cookie-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setPreferencesVisible(false);
              setBannerVisible(!readConsentPreferences().decided);
            }
          }}
        >
          <div
            ref={dialogRef}
            className="vam-cookie-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vam-cookie-title"
            tabIndex={-1}
          >
            <div className="vam-cookie-dialog-heading">
              <div>
                <p>VAM privacy choices</p>
                <h2 id="vam-cookie-title">Cookie preferences</h2>
              </div>
              <button
                type="button"
                className="vam-cookie-close"
                aria-label="Close cookie preferences"
                onClick={() => {
                  setPreferencesVisible(false);
                  setBannerVisible(!readConsentPreferences().decided);
                }}
              >
                ×
              </button>
            </div>

            <p className="vam-cookie-dialog-description">
              Choose whether optional analytics cookies may be used. Essential
              functionality remains enabled.
            </p>

            <div className="vam-cookie-preference-list">
              <label className="vam-cookie-preference vam-cookie-essential">
                <span>
                  <strong>Essential</strong>
                  <small>Required for core website functionality.</small>
                </span>
                <input type="checkbox" checked disabled aria-label="Essential cookies always enabled" />
              </label>

              <label className="vam-cookie-preference">
                <span>
                  <strong>Analytics</strong>
                  <small>Helps us understand website use through Google Analytics.</small>
                </span>
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(event) => setAnalyticsEnabled(event.target.checked)}
                  aria-label="Allow optional analytics cookies"
                />
              </label>
            </div>

            <div className="vam-cookie-dialog-actions">
              <button
                type="button"
                className="vam-cookie-button vam-cookie-secondary"
                onClick={() => saveChoice(false)}
              >
                Reject Optional
              </button>
              <button
                type="button"
                className="vam-cookie-button vam-cookie-primary"
                onClick={() => saveChoice(analyticsEnabled)}
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
