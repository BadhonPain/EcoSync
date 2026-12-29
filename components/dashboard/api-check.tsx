"use client";

import { CheckCircle2, Loader2, ShieldAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { apiFetch, ApiError } from "@/lib/api";

type ApiCheckState =
  | { status: "loading" }
  | { status: "success"; message: string }
  | { status: "error"; message: string };

export function ApiCheck({ endpoint }: { endpoint: string }) {
  const [state, setState] = useState<ApiCheckState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;

    apiFetch<{ message: string }>(endpoint)
      .then((data) => {
        if (!cancelled) {
          setState({ status: "success", message: data.message });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            status: "error",
            message:
              error instanceof ApiError
                ? error.message
                : "Could not verify the secured API connection.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [endpoint]);

  if (state.status === "loading") {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-border/70 bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin text-primary" />
        Verifying secure API access with your JWT...
      </div>
    );
  }

  if (state.status === "success") {
    return (
      <div className="flex items-start gap-2.5 rounded-xl border border-emerald-600/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <span>
          <span className="font-semibold">API connection verified.</span>{" "}
          {state.message}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive">
      <ShieldAlert className="mt-0.5 size-4 shrink-0" />
      <span>{state.message}</span>
    </div>
  );
}
