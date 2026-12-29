import { LayoutDashboard } from "lucide-react";
import { WorkspacePlaceholder } from "@/components/dashboard/workspace-placeholder";
import { requirePageRole } from "@/lib/server-auth";

export const metadata = {
  title: "Admin Dashboard",
};

export default async function AdminDashboardPage() {
  const session = await requirePageRole("admin");

  return (
    <WorkspacePlaceholder
      user={session.user}
      role="admin"
      endpoint="/api/admin/overview"
      icon={LayoutDashboard}
      title="Admin dashboard"
      description="This is your admin control center. Soon you will manage waste categories, service areas, operators, collection requests, payments, and platform analytics."
      nextUp="Next, this dashboard will provide full platform insights and management tools."
    />
  );
}
