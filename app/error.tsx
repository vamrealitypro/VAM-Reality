"use client";

import { useEffect } from "react";
import { RouteErrorState } from "@/components/RouteRecovery";

export default function PublicError({ error, retry }: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Public route failed to render:", error);
  }, [error]);

  return <RouteErrorState retry={retry} />;
}
