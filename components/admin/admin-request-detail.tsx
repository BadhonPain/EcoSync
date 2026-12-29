"use client";

import {
  ArrowLeft,
  CheckCircle2,
  Info,
  Loader2,
  RefreshCw,
  Trash2,
  UserRound,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { RequestDetailView } from "@/components/requests/request-detail-view";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import type { OperatorAccount } from "@/lib/operators";
import {
  CANCELLABLE_REQUEST_STATUSES,
  REASSIGNABLE_REQUEST_STATUSES,
  REJECTABLE_REQUEST_STATUSES,
  isRequestDeletable,
  requestHasRecords,
  type CollectionRequest,
} from "@/lib/requests";
import { cn } from "@/lib/utils";

type DialogKind = "reject" | "cancel" | "delete";
type BusyAction = "approve" | "reassign" | null;

export function AdminRequestDetail({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [operators, setOperators] = useState<OperatorAccount[] | null>(null);
  const [operatorsError, setOperatorsError] = useState<string | null>(null);
  const [selectedOperatorId, setSelectedOperatorId] = useState("");
  const [busyAction, setBusyAction] = useState<BusyAction>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [dialog, setDialog] = useState<DialogKind | null>(null);
  const [dialogReason, setDialogReason] = useState("");
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [dialogBusy, setDialogBusy] = useState(false);

  const fetchRequest = useCallback(
    () => apiFetch<CollectionRequest>(`/api/admin/requests/${requestId}`),
    [requestId]
  );

  const loadOperators = useCallback(async () => {
    try {
      const data = await apiFetch<OperatorAccount[]>(
        "/api/admin/operators?status=active&sort=name"
      );
      setOperators(data);
      setOperatorsError(null);
    } catch (error) {
      setOperators([]);
      setOperatorsError(
        getApiErrorMessage(
          error,
          "We could not load active operators right now."
        )
      );
    }
  }, []);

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
    let cancelled = false;
    apiFetch<OperatorAccount[]>("/api/admin/operators?status=active&sort=name")
      .then((data) => {
        if (cancelled) return;
        setOperators(data);
        setOperatorsError(null);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setOperators([]);
        setOperatorsError(
          getApiErrorMessage(
            error,
            "We could not load active operators right now."
          )
        );
      });
    return () => {
      cancelled = true;
    };
  }, []);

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

  const applyUpdate = (updated: CollectionRequest, message: string) => {
    setRequest(updated);
    setSelectedOperatorId("");
    setActionError(null);
    toast.success(message);
  };

  const approveRequest = async () => {
    if (!request || busyAction) return;
    if (!selectedOperatorId) {
      setActionError("Select an active operator before approving this request.");
      return;
    }
    setBusyAction("approve");
    setActionError(null);
    try {
      const updated = await apiFetch<CollectionRequest>(
        `/api/admin/requests/${request.id}/approve`,
        {
          method: "POST",
          body: JSON.stringify({ operatorId: selectedOperatorId }),
        }
      );
      applyUpdate(updated, "Request approved and operator assigned.");
    } catch (error) {
      setActionError(
        getApiErrorMessage(
          error,
          "We could not approve this request right now."
        )
      );
    } finally {
      setBusyAction(null);
    }
  };

  const reassignRequest = async () => {
    if (!request || busyAction) return;
    if (!selectedOperatorId) {
      setActionError("Select a new operator before reassigning this request.");
      return;
    }
    setBusyAction("reassign");
    setActionError(null);
    try {
      const updated = await apiFetch<CollectionRequest>(
        `/api/admin/requests/${request.id}/reassign`,
        {
          method: "PATCH",
          body: JSON.stringify({ operatorId: selectedOperatorId }),
        }
      );
      applyUpdate(updated, "Operator reassigned successfully.");
    } catch (error) {
      setActionError(
        getApiErrorMessage(
          error,
          "We could not reassign the operator right now."
        )
      );
    } finally {
      setBusyAction(null);
    }
  };

  const openDialog = (kind: DialogKind) => {
    setDialog(kind);
    setDialogReason("");
    setDialogError(null);
  };

  const closeDialog = () => {
    if (dialogBusy) return;
    setDialog(null);
    setDialogReason("");
    setDialogError(null);
  };

  const confirmDialog = async () => {
    if (!request || !dialog || dialogBusy) return;
    const reason = dialogReason.trim();

    if (dialog === "reject" && (reason.length < 3 || reason.length > 300)) {
      setDialogError(
        "Enter a rejection reason between 3 and 300 characters."
      );
      return;
    }
    if (dialog === "cancel" && reason.length > 300) {
      setDialogError("Cancellation reason cannot exceed 300 characters.");
      return;
    }

    setDialogBusy(true);
    setDialogError(null);
    try {
      if (dialog === "delete") {
        await apiFetch<{ action: string; id: string }>(
          `/api/admin/requests/${request.id}`,
          { method: "DELETE" }
        );
        setDialog(null);
        setDialogReason("");
        setDialogError(null);
        toast.success("Collection request deleted.");
        router.push("/admin/requests");
        router.refresh();
        return;
      }

      const updated = await apiFetch<CollectionRequest>(
        `/api/admin/requests/${request.id}/${
          dialog === "reject" ? "reject" : "cancel"
        }`,
        {
          method: "PATCH",
          body: JSON.stringify(
            dialog === "reject"
              ? { reason }
              : { reason: reason || undefined }
          ),
        }
      );
      setRequest(updated);
      setSelectedOperatorId("");
      setActionError(null);
      setDialog(null);
      setDialogReason("");
      setDialogError(null);
      toast.success(
        dialog === "reject"
          ? "Request rejected and reason saved."
          : "Request cancelled."
      );
    } catch (error) {
      setDialogError(
        getApiErrorMessage(
          error,
          dialog === "delete"
            ? "We could not delete this request right now."
            : dialog === "reject"
              ? "We could not reject this request right now."
              : "We could not cancel this request right now."
        )
      );
    } finally {
      setDialogBusy(false);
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

  const status = request.status;
  const canApprove = status === "REQUESTED";
  const canReassign = REASSIGNABLE_REQUEST_STATUSES.includes(status);
  const canReject = REJECTABLE_REQUEST_STATUSES.includes(status);
  const canCancel = CANCELLABLE_REQUEST_STATUSES.includes(status);
  const deletable = isRequestDeletable(request);
  const hasRecords = requestHasRecords(request);

  const activeOperators = (operators ?? []).filter(
    (operator) => operator.active !== false
  );
  const assignedOperatorId = request.operator?.operatorId ?? "";
  const assignableOperators = canReassign
    ? activeOperators.filter((operator) => operator.id !== assignedOperatorId)
    : activeOperators;

  const managementPanel = (
    <section
      aria-labelledby="admin-request-actions-heading"
      className="rounded-3xl border border-border/70 bg-card p-5 shadow-xs sm:p-6"
    >
      <div>
        <h2
          id="admin-request-actions-heading"
          className="font-heading flex items-center gap-2 text-base font-bold tracking-tight"
        >
          <span className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <CheckCircle2 className="size-4" />
          </span>
          Manage request
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          {canApprove
            ? "Approve and assign an active operator, reject with a reason, or cancel this request before collection starts."
            : canReassign
              ? "Reassign the operator, reject with a reason, or cancel this request before collection starts."
              : canReject
                ? "Reject the request with a reason or cancel it before collection starts."
                : hasRecords
                  ? "Collection has started for this request, so workflow actions are locked."
                  : "This request is closed. It can be deleted because it contains no collection or payment records."}
        </p>
      </div>

      {(canApprove || canReassign) && (
        <div className="mt-4 space-y-2.5 rounded-2xl border border-border/70 bg-background/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="admin-assign-operator"
              className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground"
            >
              <UserRound className="size-3.5" />
              {canApprove ? "Assign an active operator" : "Reassign operator"}
            </label>
            {canReassign && request.operator && (
              <span className="text-xs text-muted-foreground">
                Currently assigned to{" "}
                <span className="font-medium text-foreground">
                  {request.operator.name}
                </span>
              </span>
            )}
          </div>

          {operatorsError ? (
            <div
              role="alert"
              className="flex flex-col gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive sm:flex-row sm:items-center sm:justify-between"
            >
              <span>{operatorsError}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setOperatorsError(null);
                  setOperators(null);
                  void loadOperators();
                }}
              >
                Retry
              </Button>
            </div>
          ) : operators === null ? (
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="size-3.5 animate-spin" />
              Loading active operators...
            </p>
          ) : activeOperators.length === 0 ? (
            <p className="text-xs leading-relaxed text-muted-foreground">
              No active operators are available.{" "}
              <Link
                href="/admin/operators"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Create or activate an operator account
              </Link>{" "}
              before assigning requests.
            </p>
          ) : (
            <>
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <select
                  id="admin-assign-operator"
                  value={selectedOperatorId}
                  onChange={(event) => {
                    setSelectedOperatorId(event.target.value);
                    setActionError(null);
                  }}
                  disabled={busyAction !== null}
                  className="h-10 w-full rounded-lg border border-input bg-background/80 px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60 dark:bg-input/30 sm:max-w-md"
                >
                  <option value="">
                    {canApprove
                      ? "Select an active operator"
                      : "Select a new operator"}
                  </option>
                  {assignableOperators.map((operator) => (
                    <option key={operator.id} value={operator.id}>
                      {operator.name} ({operator.email})
                    </option>
                  ))}
                </select>
                {canApprove ? (
                  <Button
                    type="button"
                    size="lg"
                    className="h-10 shrink-0 px-4 text-sm"
                    onClick={() => void approveRequest()}
                    disabled={!selectedOperatorId || busyAction !== null}
                  >
                    {busyAction === "approve" ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="size-4" />
                    )}
                    Approve &amp; assign
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="h-10 shrink-0 px-4 text-sm"
                    onClick={() => void reassignRequest()}
                    disabled={
                      !selectedOperatorId ||
                      selectedOperatorId === assignedOperatorId ||
                      busyAction !== null
                    }
                  >
                    {busyAction === "reassign" ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <RefreshCw className="size-4" />
                    )}
                    Reassign operator
                  </Button>
                )}
              </div>
              {canReassign &&
                activeOperators.length > 0 &&
                assignableOperators.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    No other active operator is available to take over this
                    request. Add or activate another operator account first.
                  </p>
                )}
            </>
          )}

          {actionError && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
            >
              <Info className="mt-0.5 size-3.5 shrink-0" />
              {actionError}
            </p>
          )}
        </div>
      )}

      {(canReject || canCancel || deletable) && (
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          {canReject && (
            <Button
              type="button"
              variant="destructive"
              size="lg"
              className="h-10 px-4 text-sm"
              onClick={() => openDialog("reject")}
              disabled={busyAction !== null}
            >
              <XCircle className="size-4" />
              Reject request
            </Button>
          )}
          {canCancel && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-10 px-4 text-sm"
              onClick={() => openDialog("cancel")}
              disabled={busyAction !== null}
            >
              <XCircle className="size-4" />
              Cancel request
            </Button>
          )}
          {deletable && (
            <Button
              type="button"
              variant="destructive"
              size="lg"
              className="h-10 px-4 text-sm"
              onClick={() => openDialog("delete")}
              disabled={busyAction !== null}
            >
              <Trash2 className="size-4" />
              Delete request
            </Button>
          )}
        </div>
      )}

      {hasRecords && (
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-border/70 bg-secondary/40 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0 text-primary" />
          This request contains collection or payment records and cannot be
          deleted. Workflow actions are locked once collection has started.
        </p>
      )}
    </section>
  );

  return (
    <>
      <RequestDetailView
        request={request}
        backHref="/admin/requests"
        backLabel="Back to requests"
        showCustomer
        footerNote={managementPanel}
      />

      {dialog && (
        <ConfirmDialog
          title={
            dialog === "reject"
              ? "Reject this request?"
              : dialog === "cancel"
                ? "Cancel this request?"
                : "Delete this request permanently?"
          }
          description={
            dialog === "reject"
              ? `Request ${request.requestNumber} will be marked as rejected and the customer will see the reason you provide. This cannot be undone.`
              : dialog === "cancel"
                ? `Request ${request.requestNumber} will be marked as cancelled and the assigned operator will be released. This cannot be undone.`
                : `Request ${request.requestNumber} will be permanently removed. This cannot be undone.`
          }
          confirmLabel={
            dialog === "reject"
              ? "Reject request"
              : dialog === "cancel"
                ? "Cancel request"
                : "Delete request"
          }
          cancelLabel="Keep request"
          loading={dialogBusy}
          loadingLabel={
            dialog === "reject"
              ? "Rejecting..."
              : dialog === "cancel"
                ? "Cancelling..."
                : "Deleting..."
          }
          error={dialogError}
          onClose={closeDialog}
          onConfirm={() => void confirmDialog()}
        >
          {dialog !== "delete" && (
            <div className="space-y-1.5">
              <label
                htmlFor="admin-request-dialog-reason"
                className="text-sm font-medium"
              >
                {dialog === "reject"
                  ? "Rejection reason (required)"
                  : "Reason (optional)"}
              </label>
              <textarea
                id="admin-request-dialog-reason"
                value={dialogReason}
                onChange={(event) => {
                  setDialogReason(event.target.value);
                  setDialogError(null);
                }}
                rows={3}
                maxLength={300}
                required={dialog === "reject"}
                placeholder={
                  dialog === "reject"
                    ? "Explain why this request is being rejected"
                    : "Optionally tell the customer why this request is being cancelled"
                }
                className="w-full rounded-lg border border-input bg-background/80 px-3 py-2 text-sm shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
              />
              <p className="text-[11px] text-muted-foreground">
                {dialog === "reject" ? "Minimum 3 characters · " : ""}
                {dialogReason.trim().length}/300 characters
              </p>
            </div>
          )}
        </ConfirmDialog>
      )}
    </>
  );
}
