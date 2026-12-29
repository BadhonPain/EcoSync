import { CustomerOverview } from "@/components/customer/customer-overview";
import { requirePageRole } from "@/lib/server-auth";

export const metadata = {
  title: "Customer Dashboard",
};

export default async function CustomerDashboardPage() {
  const session = await requirePageRole("customer");
  const displayName = session.user.name || "Customer";
  const firstName = displayName.trim().split(/\s+/)[0] || displayName;

  return <CustomerOverview userName={firstName} />;
}
