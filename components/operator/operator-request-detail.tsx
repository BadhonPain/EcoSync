"use client";

import { CalendarClock, CheckCircle2, CreditCard, Info, Loader2, Recycle, Scale } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { RequestDetailView } from "@/components/requests/request-detail-view";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import { formatCurrency, PICKUP_TIME_SLOTS, todayDateInput, type CollectionRequest } from "@/lib/requests";
import { cn } from "@/lib/utils";

type ActionKind = "schedule" | "collect" | "awaiting-payment" | "complete" | null;

export function OperatorRequestDetail({ requestId }: { requestId: string }) {
  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState<ActionKind>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTimeSlot, setScheduledTimeSlot] = useState("");
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [collectionNotes, setCollectionNotes] = useState("");
  const [recyclingNotes, setRecyclingNotes] = useState("");

  const fetchRequest = useCallback(() => apiFetch<CollectionRequest>(`/api/operator/requests/${requestId}`), [requestId]);

  useEffect(() => {
    let cancelled = false;
    fetchRequest()
      .then((data) => {
        if (cancelled) return;
        setRequest(data);
        setScheduledDate(data.scheduledDate || data.pickup.preferredDate || "");
        setScheduledTimeSlot(data.scheduledTimeSlot || data.pickup.preferredTimeSlot || "");
        const next: Record<string, string> = {};
        for (const item of data.items) next[item.categoryId] = item.actualWeightKg !== null ? String(item.actualWeightKg) : String(item.estimatedWeightKg);
        setWeights(next);
        setLoadError(null);
      })
      .catch((error: unknown) => { if (!cancelled) setLoadError(getApiErrorMessage(error, "Could not load this request.")); });
    return () => { cancelled = true; };
  }, [fetchRequest]);

  const reload = async () => {
    setLoadError(null);
    try {
      const data = await fetchRequest();
      setRequest(data);
    } catch (error) {
      setLoadError(getApiErrorMessage(error, "Could not load this request."));
    }
  };

  const run = async (kind: Exclude<ActionKind, null>, fn: () => Promise<CollectionRequest>, success: string) => {
    setBusy(kind);
    setActionError(null);
    try {
      const updated = await fn();
      setRequest(updated);
      toast.success(success);
    } catch (error) {
      setActionError(getApiErrorMessage(error, "Action failed. Please try again."));
    } finally {
      setBusy(null);
    }
  };

  if (loadError && !request) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-destructive/30 bg-card p-6 text-center shadow-xs">
        <p role="alert" className="text-sm text-destructive">{loadError}</p>
        <div className="mt-4 flex justify-center gap-3">
          <Button variant="outline" onClick={() => void reload()}>Try again</Button>
          <Link href="/operator/requests" className={cn(buttonVariants(), "h-9")}>Back</Link>
        </div>
      </div>
    );
  }

  if (!request) {
    return <div className="flex flex-col items-center justify-center rounded-3xl border border-border/70 bg-card py-24"><Loader2 className="size-6 animate-spin text-muted-foreground" /><p className="mt-3 text-sm text-muted-foreground">Loading request details...</p></div>;
  }

  const actionPanel = (
    <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-xs sm:p-6">
      <h2 className="font-heading flex items-center gap-2 text-base font-bold tracking-tight"><span className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary"><CheckCircle2 className="size-4" /></span>Operator actions</h2>
      {actionError && <p role="alert" className="mt-3 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">{actionError}</p>}

      {request.status === "APPROVED" && (
        <div className="mt-4 space-y-4">
          <p className="text-xs text-muted-foreground">Confirm the pickup schedule for this approved request.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="op-scheduled-date" className="text-xs font-medium text-muted-foreground">Scheduled date</label>
              <Input id="op-scheduled-date" type="date" min={todayDateInput()} value={scheduledDate} onChange={(e)=>setScheduledDate(e.target.value)} className="h-10 bg-background/80 text-sm" />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="op-scheduled-slot" className="text-xs font-medium text-muted-foreground">Time slot</label>
              <select id="op-scheduled-slot" value={scheduledTimeSlot} onChange={(e)=>setScheduledTimeSlot(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background/80 px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30">
                <option value="">Select a time slot</option>
                {PICKUP_TIME_SLOTS.map((slot)=>(<option key={slot} value={slot}>{slot}</option>))}
              </select>
            </div>
          </div>
          <Button type="button" className="h-10 px-4 text-sm" disabled={busy!==null} onClick={() => void run("schedule", () => apiFetch<CollectionRequest>(`/api/operator/requests/${request.id}/schedule`, { method:"PATCH", body: JSON.stringify({ scheduledDate, scheduledTimeSlot }) }), "Pickup scheduled.")}>
            {busy==="schedule" ? <Loader2 className="size-4 animate-spin" /> : <CalendarClock className="size-4" />}Confirm schedule
          </Button>
        </div>
      )}

      {request.status === "SCHEDULED" && (
        <div className="mt-4 space-y-4">
          <p className="text-xs text-muted-foreground">Record actual collected weights for each item. The final fee is calculated from these weights and the saved per-kg price.</p>
          <div className="space-y-3">
            {request.items.map((item) => (
              <div key={item.categoryId} className="grid gap-2 rounded-2xl border border-border/70 bg-background/50 p-3 sm:grid-cols-[1fr_180px] sm:items-end">
                <div>
                  <p className="text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">Estimated {item.estimatedWeightKg} kg · {formatCurrency(item.pricePerKg)}/kg</p>
                </div>
                <div className="space-y-1">
                  <label htmlFor={`weight-${item.categoryId}`} className="text-xs font-medium text-muted-foreground">Actual weight (kg)</label>
                  <Input id={`weight-${item.categoryId}`} type="number" min="0" step="0.01" value={weights[item.categoryId] ?? ""} onChange={(e)=>setWeights((prev)=>({ ...prev, [item.categoryId]: e.target.value }))} className="h-10 bg-background/80 text-sm" />
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="collection-notes" className="text-xs font-medium text-muted-foreground">Collection notes (optional)</label>
            <textarea id="collection-notes" value={collectionNotes} onChange={(e)=>setCollectionNotes(e.target.value)} rows={3} maxLength={500} className="w-full rounded-lg border border-input bg-background/80 px-3 py-2 text-sm shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30" placeholder="Any notes about the collection" />
          </div>
          <Button type="button" className="h-10 px-4 text-sm" disabled={busy!==null} onClick={() => void run("collect", () => apiFetch<CollectionRequest>(`/api/operator/requests/${request.id}/collect`, { method:"PATCH", body: JSON.stringify({ items: request.items.map((item)=>({ categoryId: item.categoryId, actualWeightKg: Number(weights[item.categoryId] ?? 0) })), collectionNotes: collectionNotes.trim() || undefined }) }), "Collection recorded.")}>
            {busy==="collect" ? <Loader2 className="size-4 animate-spin" /> : <Scale className="size-4" />}Save collection & mark collected
          </Button>
        </div>
      )}

      {request.status === "COLLECTED" && (
        <div className="mt-4 space-y-3">
          <p className="text-xs text-muted-foreground">Actual weights are recorded. Mark this request as awaiting payment to calculate the final fee and notify the customer workflow.</p>
          <Button type="button" className="h-10 px-4 text-sm" disabled={busy!==null} onClick={() => void run("awaiting-payment", () => apiFetch<CollectionRequest>(`/api/operator/requests/${request.id}/awaiting-payment`, { method:"PATCH" }), "Marked as awaiting payment.")}>
            {busy==="awaiting-payment" ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" />}Mark awaiting payment
          </Button>
        </div>
      )}

      {request.status === "PAID" && (
        <div className="mt-4 space-y-4">
          <p className="text-xs text-muted-foreground">Payment is confirmed. Record the recycling outcome to complete this request.</p>
          <div className="space-y-1.5">
            <label htmlFor="recycling-notes" className="text-xs font-medium text-muted-foreground">Recycling summary / notes</label>
            <textarea id="recycling-notes" value={recyclingNotes} onChange={(e)=>setRecyclingNotes(e.target.value)} rows={4} maxLength={1000} className="w-full rounded-lg border border-input bg-background/80 px-3 py-2 text-sm shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30" placeholder="Describe how the collected waste was sorted/recycled" />
          </div>
          <Button type="button" className="h-10 px-4 text-sm" disabled={busy!==null} onClick={() => void run("complete", () => apiFetch<CollectionRequest>(`/api/operator/requests/${request.id}/complete`, { method:"PATCH", body: JSON.stringify({ recyclingSummary: { notes: recyclingNotes.trim() } }) }), "Request completed.")}>
            {busy==="complete" ? <Loader2 className="size-4 animate-spin" /> : <Recycle className="size-4" />}Complete request
          </Button>
        </div>
      )}

      {!["APPROVED","SCHEDULED","COLLECTED","PAID"].includes(request.status) && (
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-border/70 bg-secondary/40 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0 text-primary" />
          {request.status === "AWAITING_PAYMENT"
            ? "Waiting for customer payment. Once paid, you can record recycling and complete this request."
            : request.status === "COMPLETED"
              ? "This request is completed. Recycling details are recorded below."
              : "No operator action is available for this request in its current status."}
        </p>
      )}
    </section>
  );

  return <RequestDetailView request={request} backHref="/operator/requests" backLabel="Back to assigned requests" showCustomer footerNote={actionPanel} />;
}
