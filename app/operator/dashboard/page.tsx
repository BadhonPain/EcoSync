import { Truck } from "lucide-react";
import { WorkspacePlaceholder } from "@/components/dashboard/workspace-placeholder";
import { requirePageRole } from "@/lib/server-auth";

export const metadata = {
  title: "Operator Dashboard",
};

export default async function OperatorDashboardPage() {
  const session = await requirePageRole("operator");

  return (
    <WorkspacePlaceholder
      user={session.user}
      role="operator"
      endpoint="/api/operator/overview"
      icon={Truck}
      title="Operator dashboard"
      description="This is your operator workspace. Soon you will manage assigned pickups, confirm schedules, record collected waste, and log recycling outcomes."
      nextUp="Next, this workspace will include assigned requests, scheduling, collection records, and recycling processing."
    />
  );
}
