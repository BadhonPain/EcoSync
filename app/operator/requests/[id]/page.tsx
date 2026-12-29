import { OperatorRequestDetail } from "@/components/operator/operator-request-detail";

export const metadata = {
  title: "Request Details",
};

export default async function OperatorRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OperatorRequestDetail requestId={id} />;
}
