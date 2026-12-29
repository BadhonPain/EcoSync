import { AdminRequestDetail } from "@/components/admin/admin-request-detail";

export const metadata = {
  title: "Request Details",
};

export default async function AdminRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminRequestDetail requestId={id} />;
}
