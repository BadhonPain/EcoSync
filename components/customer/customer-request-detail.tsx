"use client";

import { ArrowLeft, CreditCard, Info, Loader2, XCircle } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { RequestDetailView } from "@/components/requests/request-detail-view";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import {
  CANCELLABLE_REQUEST_STATUSES,
  type CollectionRequest,
} from "@/lib/requests";
import { cn } from "@/lib/utils";

export function CustomerRequestDetail({ requestId }: { requestId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  const fetchRequest = useCallback(
    () => apiFetch<CollectionRequest>(`/api/customer/requests/${requestId}`),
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

  useEffect(() => {
    const payment = searchParams.get("payment");
    const sessionId = searchParams.get("session_id");
    if (!payment) return;

    if (payment === "cancelled") {
      toast.message("Stripe checkout was cancelled. You can try again.");
      router.replace(`/dashboard/requests/${requestId}`);
      return;
    }

    if (payment !== "success" || !sessionId) return;
    let cancelled = false;
    (async () => {
      try {
        const result = await apiFetch<{ paymentStatus: string; request: CollectionRequest }>(
          `/api/payments/checkout-session/${encodeURIComponent(sessionId)}`
        );
        if (cancelled) return;
        if (result.request) setRequest(result.request);
        if (result.request?.paymentStatus === "PAID") {
          toast.success("Payment confirmed successfully.");
        } else {
          toast.message("Payment is processing. Refresh if the status does not update.");
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(getApiErrorMessage(error, "Could not confirm payment status."));
        }
      } finally {
        if (!cancelled) router.replace(`/dashboard/requests/${requestId}`);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [requestId, router, searchParams]);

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

  const openCancel = () => {
    setCancelError(null);
    setReason("");
    setCancelOpen(true);
  };

  const confirmCancel = async () => {
    if (!request || cancelling) return;
    setCancelling(true);
    setCancelError(null);
    try {
      const updated = await apiFetch<CollectionRequest>(
        `/api/customer/requests/${request.id}/cancel`,
        {
          method: "PATCH",
          body: JSON.stringify({ reason: reason.trim() || undefined }),
        }
      );
      setRequest(updated);
      setCancelOpen(false);
      setReason("");
      toast.success("Your collection request has been cancelled.");
    } catch (error) {
      setCancelError(
        getApiErrorMessage(
          error,
          "We could not cancel this request. Please try again."
        )
      );
    } finally {
      setCancelling(false);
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
            href="/dashboard/requests"
            className={cn(buttonVariants({ size: "lg" }), "h-10 px-4 text-sm")}
          >
            <ArrowLeft className="size-4" />
            Back to my requests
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

  const canCancel = CANCELLABLE_REQUEST_STATUSES.includes(request.status);
  const canPay = request.status === "AWAITING_PAYMENT";

  const payWithStripe = async () => {
    if (!request || paying) return;
    setPaying(true);
    try {
      const result = await apiFetch<{ url: string; sessionId: string }>(
        "/api/payments/create-checkout-session",
        {
          method: "POST",
          body: JSON.stringify({ requestId: request.id }),
        }
      );
      if (!result.url) {
        throw new Error("Missing Stripe checkout URL");
      }
      window.location.assign(result.url);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not start Stripe checkout."));
      setPaying(false);
    }
  };

  return (
    <>
      <RequestDetailView
        request={request}
        backHref="/dashboard/requests"
        backLabel="Back to my requests"
        actions={
          canCancel || canPay ? (
            <div className="flex flex-wrap items-center gap-2">
              {canPay && (
                <Button type="button" size="lg" className="h-10 px-4 text-sm" disabled={paying} onClick={() => void payWithStripe()}>
                  {paying ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" />}
                  Pay with Stripe
                </Button>
              )}
              {canCancel && (
                <Button
                  type="button"
                  variant="destructive"
                  size="lg"
                  className="h-10 px-4 text-sm"
                  onClick={openCancel}
                >
                  <XCircle className="size-4" />
                  Cancel request
                </Button>
              )}
            </div>
          ) : undefined
        }
        footerNote={
          request.status === "CANCELLED" ? (
            <p className="flex items-start gap-2 rounded-2xl border border-border/70 bg-secondary/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-primary" />
              This request was cancelled. You can create a new pickup request
              at any time.
            </p>
          ) : request.status === "REJECTED" ? (
            <p className="flex items-start gap-2 rounded-2xl border border-border/70 bg-secondary/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-primary" />
              This request was rejected by an admin. Review the rejection
              reason above, and you can submit a new pickup request at any
              time.
            </p>
          ) : request.status === "AWAITING_PAYMENT" ? (
            <p className="flex items-start gap-2 rounded-2xl border border-border/70 bg-secondary/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-primary" />
              Your waste has been collected and the final fee is ready. Complete
              payment to move this request to recycling/completion.
            </p>
          ) : canCancel ? (
            <p className="flex items-start gap-2 rounded-2xl border border-border/70 bg-secondary/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-primary" />
              You can cancel this request while it is Requested, Approved or
              Scheduled. Once collection starts, cancellation is no longer
              available.
            </p>
          ) : (
            <p className="flex items-start gap-2 rounded-2xl border border-border/70 bg-secondary/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-primary" />
              This request can no longer be cancelled because collection has
              started or the request is closed. Contact support if you need
              help with an active collection.
            </p>
          )
        }
      />

      {cancelOpen && (
        <ConfirmDialog
          title="Cancel this pickup request?"
          description={`Request ${request.requestNumber} will be marked as cancelled and the EcoSync team will stop processing it. This cannot be undone.`}
          confirmLabel="Cancel request"
          cancelLabel="Keep request"
          loading={cancelling}
          error={cancelError}
          onClose={() => {
            if (!cancelling) setCancelOpen(false);
          }}
          onConfirm={() => void confirmCancel()}
        >
          <div className="space-y-1.5">
            <label
              htmlFor="cancel-reason"
              className="text-sm font-medium"
            >
              Reason{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </label>
            <textarea
              id="cancel-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              rows={3}
              maxLength={300}
              placeholder="Let us know why you are cancelling this request"
              className="w-full rounded-lg border border-input bg-background/80 px-3 py-2 text-sm shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
            />
            <p className="text-[11px] text-muted-foreground">
              {reason.trim().length}/300 characters
            </p>
          </div>
        </ConfirmDialog>
      )}
    </>
  );
}
