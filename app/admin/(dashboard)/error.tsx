"use client";

import { useEffect } from "react";
import { RouteErrorState } from "@/components/RouteRecovery";

export default function AdminRouteError({ error, retry }: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Admin route failed to render:", error);
  }, [error]);

  return <RouteErrorState title="Admin content could not be loaded." retry={retry} />;
}
