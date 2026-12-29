import { OperatorOverview } from "@/components/operator/operator-overview";
import { requirePageRole } from "@/lib/server-auth";

export const metadata = {
  title: "Operator Dashboard",
};

export default async function OperatorDashboardPage() {
  const session = await requirePageRole("operator");
  return <OperatorOverview userName={session.user.name} />;
}
