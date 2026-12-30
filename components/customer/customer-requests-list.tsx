"use client";

import {
  ArrowRight,
  ClipboardList,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/requests/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import {
  formatCurrency,
  formatDateOnly,
  formatDateTime,
  formatWeight,
  REQUEST_STATUS_META,
  REQUEST_STATUSES,
  type CollectionRequest,
  type RequestStatus,
} from "@/lib/requests";
import { cn } from "@/lib/utils";

type StatusFilter = RequestStatus | "ALL";
type SortOrder = "newest" | "oldest";

export function CustomerRequestsList() {
  const [requests, setRequests] = useState<CollectionRequest[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 8;

  const fetchRequests = useCallback(
    () => apiFetch<CollectionRequest[]>("/api/customer/requests"),
    []
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await fetchRequests();
      setRequests(data);
      setLoadError(null);
    } catch (error) {
      setLoadError(
        getApiErrorMessage(
          error,
          "We could not load your collection requests right now."
        )
      );
    } finally {
      setRefreshing(false);
    }
  }, [fetchRequests]);

  useEffect(() => {
    let cancelled = false;
    fetchRequests()
      .then((data) => {
        if (cancelled) return;
        setRequests(data);
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setLoadError(
          getApiErrorMessage(
            error,
            "We could not load your collection requests right now."
          )
        );
      });
    return () => {
      cancelled = true;
    };
  }, [fetchRequests]);

  const filteredRequests = useMemo(() => {
    if (!requests) return [];
    const term = search.trim().toLowerCase();
    const filtered = requests.filter((request) => {
      const matchesSearch =
        !term || request.requestNumber.toLowerCase().includes(term);
      const matchesStatus =
        statusFilter === "ALL" || request.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    return filtered.sort((a, b) => {
      const diff =
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return sortOrder === "oldest" ? diff : -diff;
    });
  }, [requests, search, sortOrder, statusFilter]);



  const totalPages = Math.max(Math.ceil(filteredRequests.length / PAGE_SIZE), 1);
  const safePage = Math.min(page, totalPages);
  const pagedRequests = filteredRequests.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const hasFilters = search.trim() !== "" || statusFilter !== "ALL";
  const loading = !requests && !loadError;

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setSortOrder("newest");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            My Requests
          </p>
          <h1 className="font-heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            My collection requests
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Track every waste pickup you have requested, search by request
            number, and filter by current status.
          </p>
        </div>
        <Link
          href="/dashboard/request-pickup"
          className={cn(buttonVariants({ size: "lg" }), "h-10 shrink-0 px-4 text-sm")}
        >
          <Plus className="size-4" />
          Request pickup
        </Link>
      </div>

      <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-[1fr_200px_180px_auto] md:items-end">
          <div className="space-y-1.5">
            <label
              htmlFor="request-search"
              className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
            >
              <Search className="size-3.5" />
              Search by request number
            </label>
            <Input
              id="request-search"
              value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(1); }}
              placeholder="e.g. ECO-261229-A1B2C3"
              className="h-10 bg-background/80 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="request-status-filter"
              className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
            >
              <SlidersHorizontal className="size-3.5" />
              Status
            </label>
            <select
              id="request-status-filter"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as StatusFilter);
                setPage(1);
              }}
              className="h-10 w-full rounded-lg border border-input bg-background/80 px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
            >
              <option value="ALL">All statuses</option>
              {REQUEST_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {REQUEST_STATUS_META[status].label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="request-sort"
              className="text-xs font-medium text-muted-foreground"
            >
              Sort by request date
            </label>
            <select
              id="request-sort"
              value={sortOrder}
              onChange={(event) => { setSortOrder(event.target.value as SortOrder); setPage(1); }}
              className="h-10 w-full rounded-lg border border-input bg-background/80 px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>

          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-10 px-3.5 text-sm"
            onClick={() => void refresh()}
            disabled={refreshing}
            aria-label="Refresh requests"
          >
            <RefreshCw
              className={cn("size-4", refreshing && "animate-spin")}
            />
            Refresh
          </Button>
        </div>

        {requests && (
          <p className="mt-3 border-t border-border/70 pt-3 text-xs text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {filteredRequests.length}
            </span>{" "}
            of {requests.length} request{requests.length === 1 ? "" : "s"}
            {hasFilters ? " matching your filters" : ""}.
          </p>
        )}
      </div>

      {loadError && !requests ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="text-destructive">{loadError}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refresh()}
          >
            Try again
          </Button>
        </div>
      ) : loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-2xl border border-border/70 bg-card"
            />
          ))}
        </div>
      ) : requests && requests.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/70 px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
            <ClipboardList className="size-7" />
          </span>
          <h2 className="font-heading mt-4 text-lg font-bold">
            No pickup requests yet
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            When you request a waste pickup, it will appear here with its
            request number, estimated fee and live status.
          </p>
          <Link
            href="/dashboard/request-pickup"
            className={cn(buttonVariants({ size: "lg" }), "mt-5 h-10 px-4 text-sm")}
          >
            <Plus className="size-4" />
            Request your first pickup
          </Link>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/70 px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Search className="size-6" />
          </span>
          <h2 className="font-heading mt-4 text-lg font-bold">
            No requests match your filters
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
            Try a different request number or status, or clear the filters to
            see all of your requests.
          </p>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="mt-5 h-10 px-4 text-sm"
            onClick={clearFilters}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {loadError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-3 text-sm text-destructive"
            >
              {loadError}
            </div>
          )}
          {pagedRequests.map((request) => {
            const categoryNames = request.items.map((item) => item.name);
            const pickupDate = request.scheduledDate ?? request.pickup.preferredDate;
            return (
              <article
                key={request.id}
                className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-base font-bold tracking-wide">
                        {request.requestNumber}
                      </h2>
                      <RequestStatusBadge status={request.status} />
                      <PaymentStatusBadge status={request.paymentStatus} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Requested on {formatDateTime(request.createdAt)}
                    </p>

                    <div className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
                          Waste categories
                        </p>
                        <p className="mt-0.5 font-medium">
                          {categoryNames.slice(0, 2).join(", ")}
                          {categoryNames.length > 2
                            ? ` +${categoryNames.length - 2} more`
                            : ""}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
                          {request.scheduledDate
                            ? "Scheduled pickup"
                            : "Preferred pickup"}
                        </p>
                        <p className="mt-0.5 font-medium">
                          {formatDateOnly(pickupDate)} ·{" "}
                          {request.scheduledTimeSlot ??
                            request.pickup.preferredTimeSlot}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
                          Estimated weight / fee
                        </p>
                        <p className="mt-0.5 font-medium">
                          {formatWeight(
                            request.items.reduce(
                              (sum, item) => sum + item.estimatedWeightKg,
                              0
                            )
                          )}{" "}
                          ·{" "}
                          <span className="text-primary">
                            {formatCurrency(request.estimatedTotal)}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-stretch gap-2 sm:flex-row sm:items-center lg:flex-col">
                    <Link
                      href={`/dashboard/requests/${request.id}`}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "h-9 px-3.5"
                      )}
                    >
                      View details
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
          {filteredRequests.length > PAGE_SIZE && (
            <div className="flex items-center justify-between gap-3 border-t border-border/70 px-4 py-3 sm:px-5">
              <p className="text-xs text-muted-foreground">
                Showing {(safePage - 1) * PAGE_SIZE + 1}-{Math.min(safePage * PAGE_SIZE, filteredRequests.length)} of {filteredRequests.length}
              </p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="h-8" disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</Button>
                <span className="text-xs text-muted-foreground">Page {safePage} / {totalPages}</span>
                <Button variant="outline" size="sm" className="h-8" disabled={safePage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Next</Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
