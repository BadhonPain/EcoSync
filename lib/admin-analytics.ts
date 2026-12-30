import { apiFetch } from "@/lib/api";

export type AnalyticsRange = {
  from: string;
  to: string;
  preset: string;
  granularity: "day" | "week" | "month";
};

export type AnalyticsKpis = {
  totalRequests: number;
  pendingRequests: number;
  approvedRequests: number;
  collectedCollections: number;
  completedCollections: number;
  cancelledRequests: number;
  rejectedRequests: number;
  paidRevenue: number;
  paidRevenueInRange?: number;
  totalCollectedKg: number;
  totalRecycledKg: number;
  totalEstimatedKg: number;
  recyclingRate: number;
  requestsInRange: number;
};

export type AnalyticsTrendPoint = {
  key: string;
  label: string;
  requests: number;
  collectedKg: number;
  recycledKg: number;
  completed: number;
};

export type AnalyticsCategoryPoint = {
  categoryId: string;
  name: string;
  requestCount: number;
  estimatedKg: number;
  actualKg: number;
  recycledKg: number;
};

export type AnalyticsStatusPoint = {
  status: string;
  count: number;
};

export type AdminAnalytics = {
  range: AnalyticsRange;
  kpis: AnalyticsKpis;
  trend: AnalyticsTrendPoint[];
  byCategory: AnalyticsCategoryPoint[];
  byStatus: AnalyticsStatusPoint[];
};

export type AnalyticsPreset = "7d" | "30d" | "90d" | "12m";

export async function getAdminAnalytics(params?: {
  preset?: AnalyticsPreset;
  from?: string;
  to?: string;
  granularity?: "day" | "week" | "month";
}): Promise<AdminAnalytics> {
  const search = new URLSearchParams();
  if (params?.preset) search.set("preset", params.preset);
  if (params?.from) search.set("from", params.from);
  if (params?.to) search.set("to", params.to);
  if (params?.granularity) search.set("granularity", params.granularity);
  const qs = search.toString();
  return apiFetch<AdminAnalytics>(`/api/admin/analytics${qs ? `?${qs}` : ""}`);
}
