import { Recycle } from "lucide-react";
import { WorkspacePlaceholder } from "@/components/dashboard/workspace-placeholder";
import { requirePageRole } from "@/lib/server-auth";

export const metadata = {
  title: "Customer Dashboard",
};

export default async function CustomerDashboardPage() {
  const session = await requirePageRole("customer");

  return (
    <WorkspacePlaceholder
      user={session.user}
      role="customer"
      endpoint="/api/customer/overview"
      icon={Recycle}
      title="Customer dashboard"
      description="This is your customer dashboard. Soon you will request waste pickups, track each collection, pay securely, and see how your waste is recycled."
      nextUp="Next, your dashboard will include pickup requests, collection history, payments, and recycling summaries."
    />
  );
}
