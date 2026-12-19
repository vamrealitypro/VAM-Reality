"use client";

import { useEffect } from "react";
import { RouteErrorState } from "@/components/RouteRecovery";

export default function AdminError({ error, retry }: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Admin portal failed to load:", error);
  }, [error]);

  return <RouteErrorState title="The admin portal could not be loaded." retry={retry} />;
}
