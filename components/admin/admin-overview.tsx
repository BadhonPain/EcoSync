"use client";

import {
  ArrowRight,
  Loader2,
  MapPinned,
  Plus,
  RefreshCw,
  Tags,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import type { Category } from "@/lib/categories";
import type { ServiceArea } from "@/lib/areas";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AdminOverview({ userName }: { userName: string }) {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [areas, setAreas] = useState<ServiceArea[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    const [categoryData, areaData] = await Promise.all([
      apiFetch<Category[]>("/api/admin/categories"),
      apiFetch<ServiceArea[]>("/api/admin/areas"),
    ]);
    return { categoryData, areaData };
  }, []);

  const load = useCallback(async () => {
    try {
      const { categoryData, areaData } = await fetchData();
      setCategories(categoryData);
      setAreas(areaData);
      setError(null);
    } catch (err) {
      setCategories(null);
      setAreas(null);
      setError(
        err instanceof ApiError
          ? err.message
          : "We could not load your dashboard data."
      );
    }
  }, [fetchData]);

  useEffect(() => {
    let cancelled = false;
    fetchData()
      .then(({ categoryData, areaData }) => {
        if (cancelled) return;
        setCategories(categoryData);
        setAreas(areaData);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setCategories(null);
        setAreas(null);
        setError(
          err instanceof ApiError
            ? err.message
            : "We could not load your dashboard data."
        );
      });
    return () => {
      cancelled = true;
    };
  }, [fetchData]);

  const activeCategories = categories?.filter((item) => item.active).length ?? 0;
  const activeAreas = areas?.filter((item) => item.active).length ?? 0;
  const loading = !categories && !areas && !error;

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
            Manage the waste categories and service areas customers can choose
            from. Changes take effect immediately across the public website and
            new pickup requests.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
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
        <StatCard
          label="Total categories"
          value={categories ? String(categories.length) : loading ? null : "—"}
          hint={`${activeCategories} active`}
          icon={Tags}
        />
        <StatCard
          label="Active categories"
          value={categories ? String(activeCategories) : loading ? null : "—"}
          hint="Visible to customers"
          icon={Tags}
        />
        <StatCard
          label="Total service areas"
          value={areas ? String(areas.length) : loading ? null : "—"}
          hint={`${activeAreas} active`}
          icon={MapPinned}
        />
        <StatCard
          label="Active service areas"
          value={areas ? String(activeAreas) : loading ? null : "—"}
          hint="Available for pickup"
          icon={MapPinned}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-xs">
          <div className="flex items-start justify-between gap-4">
            <div>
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
            </div>
          </div>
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
        Operator management, collection requests, payments and analytics will be
        added to this workspace in the next milestones.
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
        <span className="text-[11px] text-muted-foreground">{hint}</span>
      </div>
    </div>
  );
}
