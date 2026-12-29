import { AdminOverview } from "@/components/admin/admin-overview";
import { requirePageRole } from "@/lib/server-auth";

export const metadata = {
  title: "Admin Dashboard",
};

export default async function AdminDashboardPage() {
  const session = await requirePageRole("admin");

  return <AdminOverview userName={session.user.name || "Admin"} />;
}
