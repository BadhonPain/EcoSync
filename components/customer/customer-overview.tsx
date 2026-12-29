"use client";

import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  ChartPie,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  Loader2,
  Plus,
  Recycle,
  RefreshCw,
  Scale,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/requests/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import {
  formatCurrency,
  formatDateOnly,
  formatDateTime,
  formatWeight,
  REQUEST_STATUS_META,
  REQUEST_STATUSES,
  type CustomerOverview,
  type RequestStatus,
} from "@/lib/requests";
import { cn } from "@/lib/utils";

type SummaryCard = {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
};

function buildSummaryCards(overview: CustomerOverview): SummaryCard[] {
  const { stats, statusCounts } = overview;
  const cancelled = statusCounts.CANCELLED ?? 0;
  const rejected = statusCounts.REJECTED ?? 0;
  const closedHints = [
    cancelled > 0 ? `${cancelled} cancelled` : null,
    rejected > 0 ? `${rejected} rejected` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return [
    {
      label: "Total requests",
      value: String(stats.totalRequests),
      hint: closedHints || "All requests you have submitted",
      icon: ClipboardList,
    },
    {
      label: "Pending requests",
      value: String(stats.pendingRequests),
      hint: "Requested or approved",
      icon: Clock,
    },
    {
      label: "Scheduled pickups",
      value: String(stats.scheduledPickups),
      hint: "Pickup date confirmed",
      icon: CalendarDays,
    },
    {
      label: "Completed collections",
      value: String(stats.completedCollections),
      hint: "Fully completed requests",
      icon: CheckCircle2,
    },
    {
      label: "Total waste collected",
      value: formatWeight(stats.totalWasteCollectedKg),
      hint: "Recorded actual weight",
      icon: Scale,
    },
    {
      label: "Total amount paid",
      value: formatCurrency(stats.totalAmountPaid),
      hint: "Paid collection fees",
      icon: Wallet,
    },
  ];
}

export function CustomerOverview({ userName }: { userName: string }) {
  const [overview, setOverview] = useState<CustomerOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const loadOverview = useCallback(
    () => apiFetch<CustomerOverview>("/api/customer/overview"),
    []
  );

  useEffect(() => {
    let cancelled = false;

    loadOverview()
      .then((data) => {
        if (cancelled) return;
        setOverview(data);
        setError(null);
        setInitialLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          getApiErrorMessage(
            err,
            "We could not load your dashboard overview right now."
          )
        );
        setInitialLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [loadOverview]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await loadOverview();
      setOverview(data);
      setError(null);
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          "We could not refresh your dashboard overview right now."
        )
      );
    } finally {
      setRefreshing(false);
      setInitialLoading(false);
    }
  }, [loadOverview]);

  const cards = overview ? buildSummaryCards(overview) : null;
  const statusCounts = overview?.statusCounts;
  const totalRequests = overview?.stats.totalRequests ?? 0;
  const recentRequests = overview?.recentRequests ?? [];
  const loading = initialLoading && !overview && !error;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Customer workspace
          </p>
          <h1 className="font-heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome back, {userName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            An at-a-glance view of your pickup requests, scheduled collections
            and payments — calculated from your own EcoSync records.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-10 px-4 text-sm"
            onClick={() => void refresh()}
            disabled={refreshing || initialLoading}
          >
            <RefreshCw
              className={cn("size-4", (refreshing || loading) && "animate-spin")}
            />
            Refresh
          </Button>
          <Link
            href="/dashboard/request-pickup"
            className={cn(buttonVariants({ size: "lg" }), "h-10 px-4 text-sm")}
          >
            <Plus className="size-4" />
            Request pickup
          </Link>
        </div>
      </div>

      {error && !overview ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="flex items-start gap-2 text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {error}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refresh()}
            disabled={refreshing}
          >
            Try again
          </Button>
        </div>
      ) : null}

      {error && overview ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </div>
      ) : null}

      {/* Summary cards */}
      <section aria-labelledby="overview-stats-heading">
        <h2 id="overview-stats-heading" className="sr-only">
          Your collection summary
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards
            ? cards.map((card) => (
                <SummaryCardItem key={card.label} card={card} />
              ))
            : Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-[132px] animate-pulse rounded-2xl border border-border/70 bg-card"
                />
              ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Recent collection requests */}
        <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-xs sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold tracking-tight">
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <ClipboardList className="size-4.5" />
                </span>
                Recent collection requests
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Your latest pickup requests and where they stand.
              </p>
            </div>
            <Link
              href="/dashboard/requests"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "h-9 shrink-0 px-3.5"
              )}
            >
              View all
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {!overview ? (
            <div className="mt-5 flex items-center justify-center rounded-2xl border border-border/70 bg-background/50 py-10">
              {loading ? (
                <Loader2 className="size-5 animate-spin text-muted-foreground" />
              ) : (
                <p className="text-sm text-muted-foreground">
                  Request data is unavailable right now.
                </p>
              )}
            </div>
          ) : recentRequests.length === 0 ? (
            <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-background/50 px-5 py-10 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                <Recycle className="size-6" />
              </span>
              <p className="font-heading mt-3 text-base font-bold">
                No pickup requests yet
              </p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Request your first waste pickup and track its progress here as
                it moves from request to recycling.
              </p>
              <Link
                href="/dashboard/request-pickup"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "mt-4 h-10 px-4 text-sm"
                )}
              >
                <Plus className="size-4" />
                Request your first pickup
              </Link>
            </div>
          ) : (
            <ul className="mt-5 divide-y divide-border/70">
              {recentRequests.map((request) => {
                const amount = request.finalTotal ?? request.estimatedTotal;
                const categoryNames = request.items.map((item) => item.name);
                const pickupDate =
                  request.scheduledDate ?? request.pickup.preferredDate;
                return (
                  <li key={request.id}>
                    <Link
                      href={`/dashboard/requests/${request.id}`}
                      className="-mx-2 flex flex-col gap-3 rounded-2xl px-2 py-4 transition-colors hover:bg-secondary/40 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-heading text-sm font-bold tracking-wide">
                            {request.requestNumber}
                          </span>
                          <RequestStatusBadge status={request.status} />
                          <PaymentStatusBadge
                            status={request.paymentStatus}
                          />
                        </div>
                        <p className="mt-1.5 truncate text-sm font-medium">
                          {categoryNames.slice(0, 2).join(", ")}
                          {categoryNames.length > 2
                            ? ` +${categoryNames.length - 2} more`
                            : ""}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Pickup {formatDateOnly(pickupDate)} ·{" "}
                          {request.pickup.areaName}, {request.pickup.city} ·
                          Requested {formatDateTime(request.createdAt)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                        <div className="text-left sm:text-right">
                          <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                            {request.finalTotal !== null
                              ? "Final fee"
                              : "Estimated fee"}
                          </p>
                          <p className="text-sm font-bold text-primary">
                            {formatCurrency(amount)}
                          </p>
                        </div>
                        <ChevronRight className="size-4 text-muted-foreground" />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Request status overview */}
        <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-xs sm:p-6">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold tracking-tight">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ChartPie className="size-4.5" />
            </span>
            Request status overview
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            How your {totalRequests} request{totalRequests === 1 ? "" : "s"}{" "}
            {totalRequests === 1 ? "is" : "are"} distributed across statuses.
          </p>

          {!statusCounts ? (
            <div className="mt-5 flex items-center justify-center rounded-2xl border border-border/70 bg-background/50 py-10">
              {loading ? (
                <Loader2 className="size-5 animate-spin text-muted-foreground" />
              ) : (
                <p className="text-sm text-muted-foreground">
                  Status data is unavailable right now.
                </p>
              )}
            </div>
          ) : totalRequests === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-border bg-background/50 px-5 py-8 text-center">
              <p className="text-sm font-medium">Nothing to chart yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Once you submit a pickup request, its status will be tracked
                here.
              </p>
            </div>
          ) : (
            <>
              <div
                className="mt-5 flex h-3 w-full overflow-hidden rounded-full bg-muted"
                role="img"
                aria-label="Request status distribution"
              >
                {REQUEST_STATUSES.map((status) => {
                  const count = statusCounts[status] ?? 0;
                  if (count === 0) return null;
                  return (
                    <div
                      key={status}
                      className={cn("h-full", REQUEST_STATUS_META[status].dot)}
                      style={{ width: `${(count / totalRequests) * 100}%` }}
                      title={`${REQUEST_STATUS_META[status].label}: ${count}`}
                    />
                  );
                })}
              </div>

              <ul className="mt-5 space-y-3">
                {REQUEST_STATUSES.map((status) => {
                  const count = statusCounts[status] ?? 0;
                  const percent = (count / totalRequests) * 100;
                  const meta = REQUEST_STATUS_META[status];
                  return (
                    <li
                      key={status}
                      className={cn(
                        "flex items-center gap-3 text-sm",
                        count === 0 && "opacity-55"
                      )}
                    >
                      <span
                        className={cn(
                          "size-2 shrink-0 rounded-full",
                          meta.dot
                        )}
                      />
                      <span className="w-32 shrink-0 truncate text-xs font-medium sm:w-36">
                        {meta.label}
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className={cn("h-full rounded-full", meta.dot)}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="w-7 shrink-0 text-right text-xs font-semibold tabular-nums">
                        {count}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-5 space-y-2 border-t border-border/70 pt-4">
                <StatusHighlight
                  status="REQUESTED"
                  count={statusCounts.REQUESTED ?? 0}
                  icon={Clock}
                />
                <StatusHighlight
                  status="SCHEDULED"
                  count={statusCounts.SCHEDULED ?? 0}
                  icon={CalendarDays}
                />
                <StatusHighlight
                  status="COMPLETED"
                  count={statusCounts.COMPLETED ?? 0}
                  icon={CheckCircle2}
                />
              </div>
            </>
          )}

          <Link
            href="/dashboard/requests"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            Browse all requests
            <ArrowRight className="size-3.5" />
          </Link>
        </section>
      </div>
    </div>
  );
}

function SummaryCardItem({ card }: { card: SummaryCard }) {
  const Icon = card.icon;
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {card.label}
        </p>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="font-heading mt-3 text-3xl font-bold tracking-tight">
        {card.value}
      </p>
      <p className="mt-1.5 text-xs text-muted-foreground">{card.hint}</p>
    </div>
  );
}

function StatusHighlight({
  status,
  count,
  icon: Icon,
}: {
  status: RequestStatus;
  count: number;
  icon: LucideIcon;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-secondary/50 px-3 py-2 text-xs">
      <span className="flex items-center gap-2 font-medium text-muted-foreground">
        <Icon className="size-3.5 text-primary" />
        {REQUEST_STATUS_META[status].label}
      </span>
      <span className="font-semibold">
        {count} request{count === 1 ? "" : "s"}
      </span>
    </div>
  );
}
