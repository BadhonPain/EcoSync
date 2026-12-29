"use client";

import { ArrowRight, ClipboardList, RefreshCw, Search, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PaymentStatusBadge, RequestStatusBadge } from "@/components/requests/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import { formatCurrency, formatDateOnly, formatDateTime, formatWeight, REQUEST_STATUS_META, REQUEST_STATUSES, type CollectionRequest, type RequestStatus } from "@/lib/requests";
import { cn } from "@/lib/utils";

type StatusFilter = RequestStatus | "ALL";

export function OperatorRequestsManager() {
  const [requests, setRequests] = useState<CollectionRequest[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  const fetchRequests = useCallback(() => apiFetch<CollectionRequest[]>("/api/operator/requests"), []);
  const refresh = useCallback(async () => {
    setRefreshing(true);
    try { setRequests(await fetchRequests()); setLoadError(null); }
    catch (e) { setLoadError(getApiErrorMessage(e, "Could not load assigned requests.")); }
    finally { setRefreshing(false); }
  }, [fetchRequests]);

  useEffect(() => { let c=false; fetchRequests().then(d=>{ if(!c){setRequests(d); setLoadError(null);} }).catch(e=>{ if(!c) setLoadError(getApiErrorMessage(e,"Could not load assigned requests.")); }); return ()=>{c=true;}; }, [fetchRequests]);

  const filtered = useMemo(() => {
    if (!requests) return [];
    const term = search.trim().toLowerCase();
    return requests.filter((r) => {
      const matchesSearch = !term || r.requestNumber.toLowerCase().includes(term) || r.customer.name.toLowerCase().includes(term) || r.customer.email.toLowerCase().includes(term) || r.pickup.areaName.toLowerCase().includes(term);
      const matchesStatus = statusFilter === "ALL" || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    }).sort((a,b)=>{ const diff = new Date(a.createdAt).getTime()-new Date(b.createdAt).getTime(); return sortOrder==="oldest"?diff:-diff; });
  }, [requests, search, sortOrder, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Operator · Requests</p>
          <h1 className="font-heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Assigned Requests</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">Requests assigned to you by admin. Open a request to schedule pickup, record collection, mark awaiting payment, or complete recycling.</p>
        </div>
        <Button type="button" variant="outline" size="lg" className="h-10 shrink-0 px-4 text-sm" onClick={() => void refresh()} disabled={refreshing}>
          <RefreshCw className={cn("size-4", refreshing && "animate-spin")} />Refresh
        </Button>
      </div>

      <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-[1fr_200px_170px] md:items-end">
          <div className="space-y-1.5">
            <label htmlFor="op-search" className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Search className="size-3.5" />Search request / customer / area</label>
            <Input id="op-search" value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Request number, customer or area" className="h-10 bg-background/80 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="op-status" className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><SlidersHorizontal className="size-3.5" />Status</label>
            <select id="op-status" value={statusFilter} onChange={(e)=>setStatusFilter(e.target.value as StatusFilter)} className="h-10 w-full rounded-lg border border-input bg-background/80 px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30">
              <option value="ALL">All statuses</option>
              {REQUEST_STATUSES.map((s)=>(<option key={s} value={s}>{REQUEST_STATUS_META[s].label}</option>))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="op-sort" className="text-xs font-medium text-muted-foreground">Sort</label>
            <select id="op-sort" value={sortOrder} onChange={(e)=>setSortOrder(e.target.value as "newest"|"oldest")} className="h-10 w-full rounded-lg border border-input bg-background/80 px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
        </div>
        {requests && <div className="mt-3 border-t border-border/70 pt-3 text-xs text-muted-foreground">Showing <span className="font-semibold text-foreground">{filtered.length}</span> of <span className="font-semibold text-foreground">{requests.length}</span> assigned request{requests.length===1?"":"s"}</div>}
      </div>

      {loadError && !requests ? (
        <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive">{loadError} <Button type="button" variant="outline" size="sm" className="ml-2" onClick={()=>void refresh()}>Try again</Button></div>
      ) : !requests ? (
        <div className="flex justify-center rounded-3xl border border-border/70 bg-card py-20"><RefreshCw className="size-6 animate-spin text-muted-foreground" /></div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/70 px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary"><ClipboardList className="size-7" /></span>
          <h2 className="font-heading mt-4 text-lg font-bold">{requests.length===0?"No assigned requests yet":"No requests match your filters"}</h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">{requests.length===0?"When an admin assigns a pickup request to you, it will appear here.":"Try a different search or status filter."}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((request) => (
            <article key={request.id} className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs transition-shadow hover:shadow-md">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-base font-bold tracking-wide">{request.requestNumber}</h2>
                    <RequestStatusBadge status={request.status} />
                    <PaymentStatusBadge status={request.paymentStatus} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">Submitted {formatDateTime(request.createdAt)} · {request.customer.name} ({request.customer.email})</p>
                  <div className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <div><p className="text-[11px] tracking-wide text-muted-foreground uppercase">Pickup</p><p className="mt-0.5 font-medium">{formatDateOnly(request.scheduledDate || request.pickup.preferredDate)} · {request.scheduledTimeSlot || request.pickup.preferredTimeSlot}</p></div>
                    <div><p className="text-[11px] tracking-wide text-muted-foreground uppercase">Area</p><p className="mt-0.5 font-medium">{request.pickup.areaName}, {request.pickup.city}</p></div>
                    <div><p className="text-[11px] tracking-wide text-muted-foreground uppercase">Estimated weight</p><p className="mt-0.5 font-medium">{formatWeight(request.items.reduce((s,i)=>s+i.estimatedWeightKg,0))}</p></div>
                    <div><p className="text-[11px] tracking-wide text-muted-foreground uppercase">Fee</p><p className="mt-0.5 font-medium text-primary">{formatCurrency(request.finalTotal ?? request.estimatedTotal)}</p></div>
                  </div>
                </div>
                <Link href={`/operator/requests/${request.id}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-9 px-3.5")}>Open <ArrowRight className="size-3.5" /></Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
