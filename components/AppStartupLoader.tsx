"use client";

import { useEffect, useRef, useState } from "react";

type StartupState = "starting" | "ready" | "offline" | "timeout";

export function AppStartupLoader() {
  const [startupState, setStartupState] = useState<StartupState>("starting");
  const [offline, setOffline] = useState(false);
  const standaloneRef = useRef(false);

  useEffect(() => {
    const iosNavigator = navigator as Navigator & { standalone?: boolean };
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.matchMedia("(display-mode: fullscreen)").matches ||
      iosNavigator.standalone === true;
    standaloneRef.current = standalone;
    if (standalone) document.documentElement.dataset.pwa = "true";

    const handleOffline = () => {
      setOffline(true);
      if (standaloneRef.current) setStartupState("offline");
    };
    const handleOnline = () => {
      setOffline(false);
      setStartupState((current) => current === "offline" || current === "timeout" ? "ready" : current);
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    setOffline(!navigator.onLine);

    let timeout = 0;
    let frame = 0;
    if (!navigator.onLine && standalone) {
      setStartupState("offline");
    } else {
      timeout = window.setTimeout(() => {
        setStartupState((current) => current === "starting" ? "timeout" : current);
      }, 10000);
      frame = window.requestAnimationFrame(() => {
        window.clearTimeout(timeout);
        setStartupState((current) => current === "starting" ? "ready" : current);
      });
    }

    return () => {
      window.clearTimeout(timeout);
      window.cancelAnimationFrame(frame);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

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
          aria-busy={startupState === "starting"}
          aria-label="VAM startup"
        >
          <div className="pwa-startup-brand" aria-hidden="true">
            <span className="pwa-startup-mark" />
            <img src="/assets/vam-logo-white.svg" alt="" className="pwa-startup-logo" />
            <span className="pwa-startup-orbit" />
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
