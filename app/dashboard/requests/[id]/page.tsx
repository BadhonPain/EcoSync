import { CustomerRequestDetail } from "@/components/customer/customer-request-detail";

export const metadata = {
  title: "Request Details",
};

export default async function CustomerRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CustomerRequestDetail requestId={id} />;
}
