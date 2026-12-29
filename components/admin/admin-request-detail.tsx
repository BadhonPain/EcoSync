"use client";

import { ArrowLeft, Info, Loader2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { RequestDetailView } from "@/components/requests/request-detail-view";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import type { CollectionRequest } from "@/lib/requests";
import { cn } from "@/lib/utils";

export function AdminRequestDetail({ requestId }: { requestId: string }) {
  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const fetchRequest = useCallback(
    () => apiFetch<CollectionRequest>(`/api/admin/requests/${requestId}`),
    [requestId]
  );

  useEffect(() => {
    let cancelled = false;
    fetchRequest()
      .then((data) => {
        if (cancelled) return;
        setRequest(data);
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setLoadError(
          getApiErrorMessage(
            error,
            "We could not load this collection request right now."
          )
        );
      });
    return () => {
      cancelled = true;
    };
  }, [fetchRequest]);

  const retry = async () => {
    setLoadError(null);
    try {
      const data = await fetchRequest();
      setRequest(data);
    } catch (error) {
      setLoadError(
        getApiErrorMessage(
          error,
          "We could not load this collection request right now."
        )
      );
    }
  };

  if (loadError && !request) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-destructive/30 bg-card p-6 text-center shadow-xs">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <Info className="size-6" />
        </span>
        <h1 className="font-heading mt-4 text-xl font-bold">
          Request unavailable
        </h1>
        <p role="alert" className="mt-2 text-sm text-muted-foreground">
          {loadError}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-10 px-4 text-sm"
            onClick={() => void retry()}
          >
            Try again
          </Button>
          <Link
            href="/admin/requests"
            className={cn(buttonVariants({ size: "lg" }), "h-10 px-4 text-sm")}
          >
            <ArrowLeft className="size-4" />
            Back to requests
          </Link>
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-border/70 bg-card py-24">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
        <p className="mt-3 text-sm text-muted-foreground">
          Loading request details...
        </p>
      </div>
    );
  }

  return (
    <RequestDetailView
      request={request}
      backHref="/admin/requests"
      backLabel="Back to requests"
      showCustomer
      footerNote={
        <p className="flex items-start gap-2 rounded-2xl border border-border/70 bg-secondary/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" />
          This is a read-only view of the customer&apos;s request. Operator
          assignment, pickup scheduling, and collection management will be
          added in the next milestone.
        </p>
      }
    />
  );
}
