"use client";

import {
  ArrowRight,
  ChevronRight,
  ClipboardList,
  Loader2,
  MapPinned,
  Plus,
  RefreshCw,
  Tags,
  UserPlus,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/requests/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { apiFetch, getApiErrorMessage } from "@/lib/api";
import type { ServiceArea } from "@/lib/areas";
import type { Category } from "@/lib/categories";
import type { OperatorAccount } from "@/lib/operators";
import {
  formatCurrency,
  formatDateTime,
  type CollectionRequest,
} from "@/lib/requests";
import { cn } from "@/lib/utils";
import { AdminAnalyticsOverview } from "@/components/admin/analytics-overview";

type OverviewData = {
  categories: Category[];
  areas: ServiceArea[];
  requests: CollectionRequest[];
  operators: OperatorAccount[];
};

async function fetchOverview(): Promise<OverviewData> {
  const [categories, areas, requests, operators] = await Promise.all([
    apiFetch<Category[]>("/api/admin/categories"),
    apiFetch<ServiceArea[]>("/api/admin/areas"),
    apiFetch<CollectionRequest[]>("/api/admin/requests"),
    apiFetch<OperatorAccount[]>("/api/admin/operators"),
  ]);
  return { categories, areas, requests, operators };
}

export function AdminOverview({ userName }: { userName: string }) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const next = await fetchOverview();
      setData(next);
      setError(null);
    } catch (err) {
      setError(
        getApiErrorMessage(err, "We could not load your dashboard data.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchOverview()
      .then((next) => {
        if (cancelled) return;
        setData(next);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          getApiErrorMessage(err, "We could not load your dashboard data.")
        );
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const categories = data?.categories ?? null;
  const areas = data?.areas ?? null;
  const requests = data?.requests ?? null;
  const operators = data?.operators ?? null;

  const activeCategories = categories?.filter((item) => item.active).length ?? 0;
  const activeAreas = areas?.filter((item) => item.active).length ?? 0;
  const activeOperators = operators?.filter((item) => item.active).length ?? 0;
  const pendingRequests =
    requests?.filter((item) => item.status === "REQUESTED").length ?? 0;

  const recentRequests = requests
    ? [...requests]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        .slice(0, 5)
    : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Admin workspace
          </p>
          <h1 className="font-heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome back, {userName.trim().split(/\s+/)[0] || userName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Review incoming pickup requests, manage Operator accounts, and
            maintain the waste categories and service areas customers can
            choose from. Changes take effect immediately across the public
            website and new pickup requests.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-10 shrink-0 px-4 text-sm"
          )}
        >
          <RefreshCw className={cn("size-4", loading && "animate-spin")} />
          Refresh
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="text-destructive">{error}</span>
          <button
            type="button"
            onClick={() => void load()}
            className={cn(buttonVariants({ variant: "outline" }), "h-9 px-3")}
          >
            Try again
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Collection requests" value={requests ? String(requests.length) : loading ? null : "—"} hint={`${pendingRequests} awaiting review`} icon={ClipboardList} />
        <StatCard label="Operators" value={operators ? String(operators.length) : loading ? null : "—"} hint={`${activeOperators} active`} icon={UsersRound} />
        <StatCard label="Total categories" value={categories ? String(categories.length) : loading ? null : "—"} hint={`${activeCategories} active`} icon={Tags} />
        <StatCard label="Service areas" value={areas ? String(areas.length) : loading ? null : "—"} hint={`${activeAreas} active`} icon={MapPinned} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Completed" value={requests ? String(requests.filter((r) => r.status === "COMPLETED").length) : loading ? null : "—"} hint="Completed collections" icon={ClipboardList} />
        <StatCard label="Awaiting payment" value={requests ? String(requests.filter((r) => r.status === "AWAITING_PAYMENT").length) : loading ? null : "—"} hint="Collected, not paid" icon={ClipboardList} />
        <StatCard label="Collected weight" value={requests ? `${requests.reduce((s, r) => s + r.items.reduce((iS, i) => iS + (typeof i.actualWeightKg === "number" ? i.actualWeightKg : 0), 0), 0).toFixed(2)} kg` : loading ? null : "—"} hint="Recorded actual weight" icon={ClipboardList} />
        <StatCard label="Paid revenue" value={requests ? formatCurrency(requests.filter((r) => r.paymentStatus === "PAID").reduce((s, r) => s + (typeof r.finalTotal === "number" ? r.finalTotal : 0), 0)) : loading ? null : "—"} hint="Paid final totals" icon={ClipboardList} />
      </div>

      <AdminAnalyticsOverview />

      <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/15 to-lime-300/25 text-primary">
              <ClipboardList className="size-5.5" />
            </span>
            <h2 className="font-heading mt-4 text-xl font-bold tracking-tight">
              Recent collection requests
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              New customer pickup requests land here and on the Requests page
              for review.
            </p>
          </div>
          <Link
            href="/admin/requests"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 shrink-0 px-4 text-sm"
            )}
          >
            View all requests
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {!requests ? (
          <div className="mt-6 flex items-center justify-center rounded-2xl border border-border/70 bg-background/50 py-10">
            {loading ? (
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            ) : (
              <p className="text-sm text-muted-foreground">
                Request data is unavailable right now.
              </p>
            )}
          </div>
        ) : recentRequests.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-border bg-background/50 px-5 py-8 text-center">
            <p className="text-sm font-medium">No pickup requests yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              As soon as a customer submits a pickup request it will appear here.
            </p>
          </div>
        ) : (
          <ul className="mt-5 divide-y divide-border/70">
            {recentRequests.map((request) => (
              <li key={request.id}>
                <Link
                  href={`/admin/requests/${request.id}`}
                  className="-mx-2 flex flex-col gap-3 rounded-2xl px-2 py-4 transition-colors hover:bg-secondary/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-heading text-sm font-bold tracking-wide">
                        {request.requestNumber}
                      </span>
                      <RequestStatusBadge status={request.status} />
                      <PaymentStatusBadge status={request.paymentStatus} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {request.customer.name} ·{" "}
                      {formatDateTime(request.createdAt)} ·{" "}
                      {request.pickup.areaName}, {request.pickup.city}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-sm font-bold text-primary">
                      {formatCurrency(request.estimatedTotal)}
                    </span>
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-xs">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/15 to-lime-300/25 text-primary">
            <UsersRound className="size-5.5" />
          </span>
          <h2 className="font-heading mt-4 text-xl font-bold tracking-tight">
            Collection operators
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Create Operator accounts, review assigned requests and collection
            statistics, and activate or deactivate accounts.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/admin/operators"
              className={cn(buttonVariants({ size: "lg" }), "h-10 px-4 text-sm")}
            >
              Manage operators
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/admin/operators?new=1"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 px-4 text-sm"
              )}
            >
              <UserPlus className="size-4" />
              Add operator
            </Link>
          </div>
        </section>

        <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-xs">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/15 to-lime-300/25 text-primary">
            <Tags className="size-5.5" />
          </span>
          <h2 className="font-heading mt-4 text-xl font-bold tracking-tight">
            Waste categories
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Create categories, set price per kg, update images and control
            which categories are active.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/admin/categories"
              className={cn(buttonVariants({ size: "lg" }), "h-10 px-4 text-sm")}
            >
              Manage categories
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/admin/categories?new=1"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 px-4 text-sm"
              )}
            >
              <Plus className="size-4" />
              Add category
            </Link>
          </div>
        </section>

        <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-xs">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/15 to-lime-300/25 text-primary">
            <MapPinned className="size-5.5" />
          </span>
          <h2 className="font-heading mt-4 text-xl font-bold tracking-tight">
            Service areas
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Define the neighbourhoods and cities where customers can request
            pickups, and activate or pause coverage at any time.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/admin/areas"
              className={cn(buttonVariants({ size: "lg" }), "h-10 px-4 text-sm")}
            >
              Manage service areas
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/admin/areas?new=1"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 px-4 text-sm"
              )}
            >
              <Plus className="size-4" />
              Add area
            </Link>
          </div>
        </section>
      </div>

      <p className="rounded-2xl border border-border/70 bg-secondary/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        Request approval and operator assignment, pickup scheduling, payments,
        recycling tracking and advanced analytics will be added to this
        workspace in the next milestones.
      </p>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string | null;
  hint: string;
  icon: typeof Tags;
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        <Icon className="size-4 text-primary" />
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        {value === null ? (
          <Loader2 className="size-7 animate-spin text-muted-foreground" />
        ) : (
          <p className="font-heading text-3xl font-bold tracking-tight">
            {value}
          </p>
        )}
        <span className="text-right text-[11px] text-muted-foreground">{hint}</span>
      </div>
    </div>
  );
}
