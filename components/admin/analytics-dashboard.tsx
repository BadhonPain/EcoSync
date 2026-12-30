"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
  ArrowLeft,
  CalendarRange,
  Filter,
  Leaf,
  Loader2,
  Recycle,
  RefreshCw,
  Scale,
  TrendingUp,
  Truck,
} from "lucide-react";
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
const GRANULARITIES = [
  { value: "day", label: "Daily" },
  { value: "week", label: "Weekly" },
  { value: "month", label: "Monthly" },
] as const;
const COLORS = ["#166534", "#22c55e", "#84cc16", "#14b8a6", "#0ea5e9", "#f59e0b", "#ef4444", "#64748b"];

function formatKg(value: number) {
  return `${Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })} kg`;
}
function pct(value: number) { return `${Number(value || 0).toFixed(1)}%`; }

function StatCard({ label, value, hint, icon: Icon }: { label: string; value: string; hint: string; icon: typeof Scale }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">{label}</p>
          <p className="font-heading mt-2 text-2xl font-bold tracking-tight">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        </div>
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5" /></span>
      </div>
    </div>
  );
}

function Panel({ title, subtitle, children, className }: { title: string; subtitle?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-border/70 bg-card p-5 shadow-xs", className)}>
      <div className="mb-4">
        <h3 className="font-heading text-base font-semibold">{title}</h3>
        {subtitle ? <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p> : null}
      </div>
      {children}
    </div>
  );
}

function Empty({ message }: { message: string }) {
  return <div className="flex h-[260px] items-center justify-center rounded-xl border border-dashed border-border/70 bg-secondary/20 px-6 text-center text-sm text-muted-foreground">{message}</div>;
}

export function AnalyticsDashboard() {
  const [preset, setPreset] = useState<AnalyticsPreset>("30d");
  const [granularity, setGranularity] = useState<"day" | "week" | "month">("day");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (opts?: { preset?: AnalyticsPreset; granularity?: "day" | "week" | "month"; from?: string; to?: string; useRange?: boolean }) => {
    setLoading(true);
    try {
      const useRange = opts?.useRange ?? (Boolean(from) && Boolean(to));
      const result = await getAdminAnalytics({
        preset: useRange ? undefined : (opts?.preset ?? preset),
        granularity: opts?.granularity ?? granularity,
        from: useRange ? (opts?.from ?? from) : undefined,
        to: useRange ? (opts?.to ?? to) : undefined,
      });
      setData(result);
      setError(null);
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not load analytics."));
    } finally {
      setLoading(false);
    }
  }, [from, to, granularity, preset]);

  useEffect(() => {
    let active = true;
    getAdminAnalytics({ preset: "30d", granularity: "day" })
      .then((result) => { if (active) { setData(result); setError(null); } })
      .catch((err) => { if (active) setError(getApiErrorMessage(err, "Could not load analytics.")); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const categoryData = useMemo(() => (data?.byCategory ?? []).map((c) => ({
    ...c,
    value: c.actualKg > 0 ? c.actualKg : c.estimatedKg,
  })), [data]);

  const hasTrend = (data?.trend ?? []).some((t) => t.requests > 0 || t.collectedKg > 0 || t.recycledKg > 0);
  const hasCategory = categoryData.some((c) => c.value > 0 || c.requestCount > 0);
  const hasStatus = (data?.byStatus ?? []).some((s) => s.count > 0);
  const topCategory = [...categoryData].sort((a,b)=>b.value-a.value)[0];
  const peak = [...(data?.trend ?? [])].sort((a,b)=>b.collectedKg-a.collectedKg || b.requests-a.requests)[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Link href="/admin/dashboard" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "mb-2 -ml-2 h-8 px-2 text-muted-foreground")}>
            <ArrowLeft className="size-4" /> Back to dashboard
          </Link>
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Admin analytics</p>
          <h1 className="font-heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Statistics & performance</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Real collection, recycling, and request insights calculated from your platform records.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="h-10" onClick={() => { setPreset("30d"); setGranularity("day"); setFrom(""); setTo(""); void load({ preset: "30d", granularity: "day", useRange: false }); }} disabled={loading}>
            Reset
          </Button>
          <Button variant="outline" className="h-10" onClick={() => void load({ useRange: Boolean(from && to) })} disabled={loading}>
            <RefreshCw className={cn("size-4", loading && "animate-spin")} /> Refresh
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium"><Filter className="size-4 text-primary" /> Filters</div>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button key={p.value} type="button" onClick={() => { setPreset(p.value); setFrom(""); setTo(""); void load({ preset: p.value, useRange: false }); }}
                  className={cn("rounded-full border px-3 py-1.5 text-xs font-medium transition-colors", preset === p.value && !from && !to ? "border-primary/30 bg-primary/10 text-primary" : "border-border/70 bg-background text-muted-foreground hover:bg-secondary")}>
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:w-auto">
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">From</span>
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">To</span>
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">Granularity</span>
              <select value={granularity} onChange={(e) => { const g = e.target.value as "day"|"week"|"month"; setGranularity(g); void load({ granularity: g, useRange: Boolean(from && to) }); }} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm">
                {GRANULARITIES.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
              </select>
            </label>
            <div className="flex items-end">
              <Button className="h-10 w-full" onClick={() => void load({ useRange: Boolean(from && to) })} disabled={loading || (Boolean(from) !== Boolean(to))}>
                <CalendarRange className="size-4" /> Apply range
              </Button>
            </div>
          </div>
        </div>
        {from && to ? <p className="mt-3 text-xs text-muted-foreground">Using custom range: {from} to {to}</p> : null}
      </div>

      {error && <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</div>}

      {loading && !data ? (
        <div className="flex items-center justify-center rounded-2xl border border-border/70 bg-card py-20 text-muted-foreground">
          <Loader2 className="size-6 animate-spin" /><span className="ml-3 text-sm">Loading analytics...</span>
        </div>
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label="Waste collected" value={formatKg(data.kpis.totalCollectedKg)} hint="Recorded actual weight (selected period)" icon={Scale} />
            <StatCard label="Waste recycled" value={formatKg(data.kpis.totalRecycledKg)} hint="Completed collections (selected period)" icon={Recycle} />
            <StatCard label="Pending requests" value={String(data.kpis.pendingRequests)} hint="Awaiting review" icon={Truck} />
            <StatCard label="Completed collections" value={String(data.kpis.completedCollections)} hint={`${data.kpis.collectedCollections} collected in period`} icon={Leaf} />
            <StatCard label="Recycling rate" value={pct(data.kpis.recyclingRate)} hint="Recycled / collected weight" icon={TrendingUp} />
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <Panel title="Collection & recycling trends" subtitle="Collected vs recycled weight over time (kg).">
              {hasTrend ? (
                <div className="h-[320px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.trend} margin={{ top: 8, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={24} />
                      <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={42} />
                      <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)" }} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Line type="monotone" dataKey="collectedKg" name="Collected (kg)" stroke="#166534" strokeWidth={2.5} dot={false} />
                      <Line type="monotone" dataKey="recycledKg" name="Recycled (kg)" stroke="#84cc16" strokeWidth={2.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : <Empty message="No trend data for this period." />}
            </Panel>

            <Panel title="Waste by category" subtitle="Actual/estimated weight distribution by waste category.">
              {hasCategory ? (
                <div className="grid items-center gap-4 md:grid-cols-[1fr_180px]">
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={65} outerRadius={100} paddingAngle={3}>
                          {categoryData.map((c, i) => <Cell key={c.categoryId} fill={COLORS[i % COLORS.length]} />)}
                        </Pie>
                        <Tooltip formatter={(v) => formatKg(Number(v ?? 0))} contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)" }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2">
                    {categoryData.map((c, i) => (
                      <div key={c.categoryId} className="flex items-center justify-between gap-3 text-sm">
                        <div className="flex min-w-0 items-center gap-2"><span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} /><span className="truncate text-muted-foreground">{c.name}</span></div>
                        <span className="font-medium">{formatKg(c.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : <Empty message="No category data available." />}
            </Panel>
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <Panel title="Requests by period" subtitle="Request volume and completed collections.">
              {hasTrend ? (
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.trend} margin={{ top: 8, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={24} />
                      <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={42} />
                      <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)" }} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Bar dataKey="requests" name="Requests" fill="#166534" radius={[6,6,0,0]} maxBarSize={40} />
                      <Bar dataKey="completed" name="Completed" fill="#22c55e" radius={[6,6,0,0]} maxBarSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : <Empty message="No request activity for this period." />}
            </Panel>

            <Panel title="Status breakdown" subtitle="Current request distribution by status.">
              {hasStatus ? (
                <div className="grid items-center gap-4 md:grid-cols-[1fr_180px]">
                  <div className="h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={data.byStatus} dataKey="count" nameKey="status" innerRadius={60} outerRadius={96} paddingAngle={3}>
                          {data.byStatus.map((s, i) => <Cell key={s.status} fill={COLORS[i % COLORS.length]} />)}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)" }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2">
                    {data.byStatus.map((s, i) => (
                      <div key={s.status} className="flex items-center justify-between gap-3 text-sm">
                        <div className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} /><span className="text-muted-foreground">{s.status.replaceAll("_"," ")}</span></div>
                        <span className="font-medium">{s.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : <Empty message="No status data available." />}
            </Panel>
          </div>

          <div className="grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
            <Panel title="Category performance" subtitle="Real request/weight totals by waste category.">
              {categoryData.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-sm">
                    <thead>
                      <tr className="border-b border-border/70 text-left text-xs text-muted-foreground">
                        <th className="pb-3 pr-4 font-medium">Category</th>
                        <th className="pb-3 pr-4 font-medium">Requests</th>
                        <th className="pb-3 pr-4 font-medium">Estimated</th>
                        <th className="pb-3 pr-4 font-medium">Collected</th>
                        <th className="pb-3 font-medium">Recycled</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categoryData.map((c) => (
                        <tr key={c.categoryId} className="border-b border-border/50 last:border-0">
                          <td className="py-3 pr-4 font-medium">{c.name}</td>
                          <td className="py-3 pr-4 text-muted-foreground">{c.requestCount}</td>
                          <td className="py-3 pr-4 text-muted-foreground">{formatKg(c.estimatedKg)}</td>
                          <td className="py-3 pr-4">{formatKg(c.actualKg)}</td>
                          <td className="py-3">{formatKg(c.recycledKg)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <Empty message="No category performance data yet." />}
            </Panel>

            <Panel title="Insights" subtitle="Derived from real platform records.">
              <div className="space-y-3">
                <div className="rounded-xl bg-secondary/50 p-4">
                  <p className="text-xs font-medium text-muted-foreground">Top category (by weight)</p>
                  <p className="mt-1 font-semibold">{topCategory?.name || "No data yet"}</p>
                  {topCategory ? <p className="mt-1 text-xs text-muted-foreground">{formatKg(topCategory.value)} recorded/estimated</p> : null}
                </div>
                <div className="rounded-xl bg-secondary/50 p-4">
                  <p className="text-xs font-medium text-muted-foreground">Peak period</p>
                  <p className="mt-1 font-semibold">{peak && (peak.requests > 0 || peak.collectedKg > 0) ? peak.label : "No activity in range"}</p>
                  {peak && (peak.requests > 0 || peak.collectedKg > 0) ? <p className="mt-1 text-xs text-muted-foreground">{peak.requests} requests, {formatKg(peak.collectedKg)} collected</p> : null}
                </div>
                <div className="rounded-xl bg-secondary/50 p-4">
                  <p className="text-xs font-medium text-muted-foreground">Paid revenue (all-time)</p>
                  <p className="mt-1 font-semibold">{formatCurrency(data.kpis.paidRevenue)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Based on paid request final totals.</p>
                </div>
                <div className="rounded-xl bg-secondary/50 p-4">
                  <p className="text-xs font-medium text-muted-foreground">Completion snapshot</p>
                  <p className="mt-1 font-semibold">{data.kpis.completedCollections} completed / {data.kpis.totalRequests} total</p>
                  <p className="mt-1 text-xs text-muted-foreground">Pending: {data.kpis.pendingRequests}, Rejected: {data.kpis.rejectedRequests}, Cancelled: {data.kpis.cancelledRequests}</p>
                </div>
              </div>
            </Panel>
          </div>
        </>
      ) : null}
    </div>
  );
}
