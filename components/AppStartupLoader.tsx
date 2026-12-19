"use client";

import { useEffect, useRef, useState } from "react";

type StartupState = "starting" | "ready" | "offline" | "timeout";

export function AppStartupLoader() {
  const [startupState, setStartupState] = useState<StartupState>("starting");
  const [offline, setOffline] = useState(false);
  const [appReady, setAppReady] = useState(false);
  const [introComplete, setIntroComplete] = useState(false);
  const [mounted, setMounted] = useState(false);
  const introHoldTimeout = useRef<number | null>(null);

  useEffect(() => {
    setMounted(true);
    let timeout = 0;
    let frame = 0;
    const handleLoad = () => {
      window.clearTimeout(timeout);
      frame = window.requestAnimationFrame(() => setAppReady(true));
    };

    const handleOffline = () => {
      setOffline(true);
      window.clearTimeout(timeout);
      setStartupState((current) =>
        current === "starting" || current === "timeout" ? "offline" : current
      );
    };
    const handleOnline = () => {
      setOffline(false);
      window.clearTimeout(timeout);
      setAppReady(true);
      setStartupState((current) =>
        current === "offline" ? "ready" : current
      );
    };

    window.addEventListener("load", handleLoad, { once: true });
    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    setOffline(!navigator.onLine);

    if (!navigator.onLine) {
      setStartupState("offline");
      setAppReady(true);
    } else {
      timeout = window.setTimeout(() => {
        setStartupState((current) => current === "starting" ? "timeout" : current);
      }, 10000);
      if (document.readyState === "complete") handleLoad();
    }

    return () => {
      window.clearTimeout(timeout);
      if (introHoldTimeout.current !== null) {
        window.clearTimeout(introHoldTimeout.current);
      }
      window.cancelAnimationFrame(frame);
      window.removeEventListener("load", handleLoad);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  useEffect(() => {
    if (
      appReady &&
      introComplete &&
      (startupState === "starting" || startupState === "timeout")
    ) {
      setStartupState("ready");
    }
  }, [appReady, introComplete, startupState]);

  function retry() {
    if (!navigator.onLine) {
      setStartupState("offline");
      return;
    }
    window.location.reload();
  }

  const isStartupVisible = startupState !== "ready";

  return (
    <>
      {isStartupVisible && (
        <section
          className="pwa-startup-screen"
          data-state={startupState}
          data-animate={startupState === "starting" ? "true" : undefined}
          data-mounted={mounted ? "true" : undefined}
          aria-busy={startupState === "starting"}
          aria-label="VAM startup"
        >
          <div className="pwa-startup-brand" aria-hidden="true">
            <span className="pwa-startup-mark" />
            <img
              src="/assets/vam-logo-black.svg"
              alt=""
              className="pwa-startup-logo pwa-startup-logo-dark"
            />
            <img
              src="/assets/vam-logo-white.svg"
              alt=""
              className="pwa-startup-logo pwa-startup-logo-light"
              onAnimationEnd={(event) => {
                if (
                  event.animationName === "vam-splash-logo" ||
                  event.animationName === "vam-splash-reduced-fade"
                ) {
                  if (introHoldTimeout.current !== null) {
                    window.clearTimeout(introHoldTimeout.current);
                  }
                  introHoldTimeout.current = window.setTimeout(() => {
                    setIntroComplete(true);
                    introHoldTimeout.current = null;
                  }, 3000);
                }
              }}
            />
          </div>
          {startupState === "starting" ? (
            <p className="sr-only" role="status" aria-live="polite">Loading VAM</p>
          ) : (
            <div className="pwa-startup-message" role="alert">
              <p>{startupState === "offline"
                ? "You are offline. Some live content may not be available."
                : "VAM is taking longer to start than expected."}</p>
              <div>
                <button type="button" onClick={retry}>Retry</button>
                {startupState === "offline" && (
                  <button type="button" className="secondary" onClick={() => setStartupState("ready")}>
                    Continue to page
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      )}
      {offline && !isStartupVisible && (
        <div className="offline-status" role="status" aria-live="polite">
          <span>You are offline. Some live content may not be available.</span>
          <button type="button" onClick={retry}>Retry</button>
        </div>
      )}
    </>
  );
}
