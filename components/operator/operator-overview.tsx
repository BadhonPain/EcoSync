"use client";

import { ArrowRight, CalendarDays, CheckCircle2, ClipboardList, Loader2, RefreshCw, Scale, Truck, Wallet } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { PaymentStatusBadge, RequestStatusBadge } from "@/components/requests/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import { formatCurrency, formatDateOnly, formatWeight, REQUEST_STATUS_META, REQUEST_STATUSES, type CollectionRequest, type RequestStatus } from "@/lib/requests";
import { cn } from "@/lib/utils";

type OperatorOverviewData = {
  user: { name: string; email: string };
  stats: {
    totalAssigned: number;
    activeAssignments: number;
    scheduledPickups: number;
    collectedRequests: number;
    awaitingPayment: number;
    completedCollections: number;
    totalCollectedWeightKg: number;
    totalFinalValue: number;
  };
  statusCounts: Record<RequestStatus, number>;
  recentRequests: CollectionRequest[];
};

export function OperatorOverview({ userName }: { userName: string }) {
  const [data, setData] = useState<OperatorOverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(() => apiFetch<OperatorOverviewData>("/api/operator/overview"), []);
  const refresh = useCallback(async () => {
    setRefreshing(true);
    try { setData(await load()); setError(null); }
    catch (e) { setError(getApiErrorMessage(e, "Could not load operator overview.")); }
    finally { setRefreshing(false); }
  }, [load]);

  useEffect(() => { let c=false; load().then(d=>{ if(!c){setData(d); setError(null);} }).catch(e=>{ if(!c) setError(getApiErrorMessage(e,"Could not load operator overview.")); }); return ()=>{c=true;}; }, [load]);

  const stats = data?.stats;
  const cards = [
    { label: "Total assigned", value: stats?.totalAssigned ?? 0, icon: ClipboardList, hint: "All requests assigned to you" },
    { label: "Active assignments", value: stats?.activeAssignments ?? 0, icon: Truck, hint: "Approved through paid" },
    { label: "Scheduled pickups", value: stats?.scheduledPickups ?? 0, icon: CalendarDays, hint: "Ready for collection" },
    { label: "Collected", value: stats?.collectedRequests ?? 0, icon: Scale, hint: "Weights recorded" },
    { label: "Completed", value: stats?.completedCollections ?? 0, icon: CheckCircle2, hint: "Recycling recorded" },
    { label: "Total final value", value: formatCurrency(stats?.totalFinalValue ?? 0), icon: Wallet, hint: `${formatWeight(stats?.totalCollectedWeightKg ?? 0)} collected` },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Operator workspace</p>
          <h1 className="font-heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Welcome back, {userName}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">Track assigned pickups, schedule collections, record actual weights, and complete recycling for your requests.</p>
        </div>
        <div className="flex gap-2.5">
          <Button type="button" variant="outline" size="lg" className="h-10 px-4 text-sm" onClick={() => void refresh()} disabled={refreshing || (!data && !error)}>
            <RefreshCw className={cn("size-4", (refreshing || (!data && !error)) && "animate-spin")} />Refresh
          </Button>
          <Link href="/operator/requests" className={cn(buttonVariants({ size: "lg" }), "h-10 px-4 text-sm")}>Assigned requests <ArrowRight className="size-4" /></Link>
        </div>
      </div>

      {error && <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</div>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{card.label}</p>
              <span className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary"><card.icon className="size-4" /></span>
            </div>
            <p className="font-heading mt-3 text-3xl font-bold tracking-tight">{typeof card.value === "number" ? card.value : card.value}</p>
            <p className="mt-1.5 text-xs text-muted-foreground">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-xs sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-bold tracking-tight">Recent assigned requests</h2>
              <p className="mt-1 text-sm text-muted-foreground">Latest requests assigned to you.</p>
            </div>
            <Link href="/operator/requests" className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-9 px-3.5")}>View all <ArrowRight className="size-3.5" /></Link>
          </div>
          {!data ? (
            <div className="mt-5 flex justify-center py-10"><Loader2 className="size-5 animate-spin text-muted-foreground" /></div>
          ) : data.recentRequests.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-border bg-background/50 px-5 py-10 text-center text-sm text-muted-foreground">No requests have been assigned to you yet.</div>
          ) : (
            <ul className="mt-5 divide-y divide-border/70">
              {data.recentRequests.map((request) => (
                <li key={request.id}>
                  <Link href={`/operator/requests/${request.id}`} className="-mx-2 flex flex-col gap-3 rounded-2xl px-2 py-4 transition-colors hover:bg-secondary/40 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-heading text-sm font-bold tracking-wide">{request.requestNumber}</span>
                        <RequestStatusBadge status={request.status} />
                        <PaymentStatusBadge status={request.paymentStatus} />
                      </div>
                      <p className="mt-1.5 text-sm font-medium">{request.customer.name} · {request.pickup.areaName}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">Pickup {formatDateOnly(request.scheduledDate || request.pickup.preferredDate)} · {request.scheduledTimeSlot || request.pickup.preferredTimeSlot}</p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">{request.finalTotal !== null ? "Final fee" : "Estimated fee"}</p>
                      <p className="text-sm font-bold text-primary">{formatCurrency(request.finalTotal ?? request.estimatedTotal)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-xs sm:p-6">
          <h2 className="font-heading text-lg font-bold tracking-tight">Status overview</h2>
          <p className="mt-1 text-sm text-muted-foreground">Your assigned requests by status.</p>
          {!data ? (
            <div className="mt-5 flex justify-center py-10"><Loader2 className="size-5 animate-spin text-muted-foreground" /></div>
          ) : (
            <ul className="mt-5 space-y-3">
              {REQUEST_STATUSES.map((status) => {
                const count = data.statusCounts[status] ?? 0;
                const total = data.stats.totalAssigned || 1;
                const meta = REQUEST_STATUS_META[status];
                return (
                  <li key={status} className={cn("flex items-center gap-3 text-sm", count === 0 && "opacity-55")}>
                    <span className={cn("size-2 shrink-0 rounded-full", meta.dot)} />
                    <span className="w-32 shrink-0 truncate text-xs font-medium sm:w-36">{meta.label}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted"><div className={cn("h-full rounded-full", meta.dot)} style={{ width: `${(count / total) * 100}%` }} /></div>
                    <span className="w-7 text-right text-xs font-semibold tabular-nums">{count}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
