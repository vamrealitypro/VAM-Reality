"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function LiveContentSync() {
  const router = useRouter();

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return;

    const supabase = createClient();
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;
    let loggedSubscriptionFailure = false;
    const channel = supabase
      .channel("site-content", { config: { private: true } })
      .on("broadcast", { event: "content_changed" }, () => {
        if (refreshTimer) clearTimeout(refreshTimer);
        refreshTimer = setTimeout(() => {
          refreshTimer = undefined;
          router.refresh();
        }, 100);
      })
      .subscribe((status, error) => {
        if (status === "SUBSCRIBED") {
          loggedSubscriptionFailure = false;
          return;
        }
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          if (!loggedSubscriptionFailure) {
            console.warn("Supabase live content subscription interrupted; Realtime will retry:", error ?? status);
            loggedSubscriptionFailure = true;
          }
        }
      });

    return () => {
      if (refreshTimer) clearTimeout(refreshTimer);
      void supabase.removeChannel(channel);
    };
  }, [router]);

  return null;
}
