import { AnalyticsDashboard } from "@/components/admin/analytics-dashboard";
import { requirePageRole } from "@/lib/server-auth";

export const metadata = {
  title: "Analytics | Admin",
};

export default async function AdminAnalyticsPage() {
  await requirePageRole("admin");
  return <AnalyticsDashboard />;
}
