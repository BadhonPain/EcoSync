"use client";

import { useCallback, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  BarChart3,
  ChevronDown,
  Leaf,
  Loader2,
  Recycle,
  RefreshCw,
  Scale,
  TrendingUp,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api";
import {
  getAdminAnalytics,
  type AdminAnalytics,
  type AnalyticsPreset,
} from "@/lib/admin-analytics";
import { formatCurrency } from "@/lib/requests";
import { cn } from "@/lib/utils";

const PRESETS: Array<{ value: AnalyticsPreset; label: string }> = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
  { value: "12m", label: "12 months" },
];

const COLORS = ["#166534", "#22c55e", "#84cc16", "#14b8a6", "#0ea5e9", "#f59e0b", "#64748b"];

function formatKg(value: number) {
  return `${Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })} kg`;
}

function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "emerald",
}: {
  label: string;
  value: string;
  hint: string;
  icon: typeof Scale;
  tone?: "emerald" | "lime" | "sky" | "amber";
}) {
  const toneClasses = {
    emerald: "from-emerald-500/15 to-emerald-500/0 text-emerald-700 dark:text-emerald-300",
    lime: "from-lime-400/20 to-lime-400/0 text-lime-700 dark:text-lime-300",
    sky: "from-sky-500/15 to-sky-500/0 text-sky-700 dark:text-sky-300",
    amber: "from-amber-400/20 to-amber-400/0 text-amber-700 dark:text-amber-300",
  }[tone];
  return (
    <div className="rounded-2xl border border-border/70 bg-background/70 p-4 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">{label}</p>
          <p className="font-heading mt-2 text-2xl font-bold tracking-tight text-foreground">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        </div>
        <span className={cn("flex size-10 items-center justify-center rounded-xl bg-gradient-to-br", toneClasses)}>
          <Icon className="size-5" />
        </span>
      </div>
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-[260px] items-center justify-center rounded-xl border border-dashed border-border/70 bg-secondary/20 px-6 text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}

export function AdminAnalyticsOverview() {
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState<AnalyticsPreset>("30d");
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (nextPreset: AnalyticsPreset) => {
    setLoading(true);
    try {
      const result = await getAdminAnalytics({ preset: nextPreset });
      setData(result);
      setError(null);
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not load analytics."));
    } finally {
      setLoading(false);
    }
  }, []);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) void load(preset);
  };

  const handlePreset = (nextPreset: AnalyticsPreset) => {
    setPreset(nextPreset);
    if (open) void load(nextPreset);
  };

  const categoryData = useMemo(() => {
    const rows = (data?.byCategory ?? []).filter((c) => c.actualKg > 0 || c.estimatedKg > 0 || c.requestCount > 0);
    return rows.slice(0, 6).map((c) => ({ ...c, value: c.actualKg > 0 ? c.actualKg : c.estimatedKg }));
  }, [data]);

  const hasTrend = (data?.trend ?? []).some((t) => t.requests > 0 || t.collectedKg > 0 || t.recycledKg > 0);
  const hasCategories = categoryData.some((c) => c.value > 0 || c.requestCount > 0);

  return (
    <section className="rounded-3xl border border-border/70 bg-card shadow-xs">
      <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/15 to-lime-300/25 text-primary ring-1 ring-primary/10">
            <BarChart3 className="size-6" />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Statistics & analytics</p>
            <h2 className="font-heading mt-1 text-xl font-bold tracking-tight">Operations insights</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Real collection, recycling, and request performance from your platform data.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/analytics" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden sm:inline-flex")}>
            Detailed analytics
            <ArrowRight className="size-4" />
          </Link>
          <Button
            type="button"
            variant={open ? "outline" : "default"}
            className="h-10 px-4"
            onClick={handleToggle}
          >
            {open ? "Hide statistics" : "Show statistics"}
            <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
          </Button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border/70 px-6 pb-6 pt-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => handlePreset(p.value)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    preset === p.value
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-border/70 bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void load(preset)}
                disabled={loading}
                className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-9")}
              >
                <RefreshCw className={cn("size-4", loading && "animate-spin")} />
                Refresh
              </button>
              <Link href="/admin/analytics" className={cn(buttonVariants({ size: "sm" }), "h-9 sm:hidden")}>
                Full analytics
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {loading && !data ? (
            <div className="flex items-center justify-center py-16 text-muted-foreground">
              <Loader2 className="size-6 animate-spin" />
              <span className="ml-3 text-sm">Loading analytics...</span>
            </div>
          ) : data ? (
            <div className="mt-5 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                <KpiCard label="Waste collected" value={formatKg(data.kpis.totalCollectedKg)} hint="Recorded actual weight (selected period)" icon={Scale} tone="emerald" />
                <KpiCard label="Waste recycled" value={formatKg(data.kpis.totalRecycledKg)} hint="Completed collections (selected period)" icon={Recycle} tone="lime" />
                <KpiCard label="Pending requests" value={String(data.kpis.pendingRequests)} hint="Awaiting review" icon={Truck} tone="amber" />
                <KpiCard label="Completed collections" value={String(data.kpis.completedCollections)} hint={`${data.kpis.collectedCollections} collected in period`} icon={Leaf} tone="emerald" />
                <KpiCard label="Recycling rate" value={`${data.kpis.recyclingRate}%`} hint="Recycled / collected weight" icon={TrendingUp} tone="sky" />
              </div>

              <div className="grid gap-5 xl:grid-cols-2">
                <div className="rounded-2xl border border-border/70 bg-background/50 p-4">
                  <div className="mb-4">
                    <h3 className="font-heading text-base font-semibold">Collection trend</h3>
                    <p className="text-xs text-muted-foreground">Requests and collected weight in the selected period.</p>
                  </div>
                  {hasTrend ? (
                    <div className="h-[280px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data.trend} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                          <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={24} />
                          <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={42} />
                          <Tooltip cursor={{ fill: "rgba(22,101,52,0.06)" }} contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)" }} />
                          <Legend wrapperStyle={{ fontSize: 12 }} />
                          <Bar dataKey="requests" name="Requests" fill="#166534" radius={[6, 6, 0, 0]} maxBarSize={42} />
                          <Bar dataKey="collectedKg" name="Collected (kg)" fill="#84cc16" radius={[6, 6, 0, 0]} maxBarSize={42} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <EmptyChart message="No collection activity in this period yet." />
                  )}
                </div>

                <div className="rounded-2xl border border-border/70 bg-background/50 p-4">
                  <div className="mb-4">
                    <h3 className="font-heading text-base font-semibold">Waste by category</h3>
                    <p className="text-xs text-muted-foreground">Distribution by recorded/estimated weight.</p>
                  </div>
                  {hasCategories ? (
                    <div className="grid items-center gap-4 md:grid-cols-[1fr_180px]">
                      <div className="h-[260px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={96} paddingAngle={3} strokeWidth={2}>
                              {categoryData.map((entry, index) => (
                                <Cell key={entry.categoryId} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value) => formatKg(Number(value ?? 0))} contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)" }} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="space-y-2">
                        {categoryData.map((c, i) => (
                          <div key={c.categoryId} className="flex items-center justify-between gap-3 text-sm">
                            <div className="flex min-w-0 items-center gap-2">
                              <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                              <span className="truncate text-muted-foreground">{c.name}</span>
                            </div>
                            <span className="font-medium text-foreground">{formatKg(c.value)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <EmptyChart message="No category weight data available yet." />
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-border/70 bg-background/50 p-4">
                <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h3 className="font-heading text-base font-semibold">Collection & recycling over time</h3>
                    <p className="text-xs text-muted-foreground">Collected vs recycled weight (kg) by period.</p>
                  </div>
                  <p className="text-xs text-muted-foreground">Paid revenue (range-independent total): <span className="font-semibold text-foreground">{formatCurrency(data.kpis.paidRevenue)}</span></p>
                </div>
                {hasTrend ? (
                  <div className="h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data.trend} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={24} />
                        <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={42} />
                        <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)" }} />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Line type="monotone" dataKey="collectedKg" name="Collected (kg)" stroke="#166534" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
                        <Line type="monotone" dataKey="recycledKg" name="Recycled (kg)" stroke="#84cc16" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <EmptyChart message="No trend data available for this period." />
                )}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
