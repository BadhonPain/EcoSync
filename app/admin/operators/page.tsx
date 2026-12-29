import { OperatorsManager } from "@/components/admin/operators-manager";

export const metadata = {
  title: "Manage Operators",
};

export default async function AdminOperatorsPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string | string[] }>;
}) {
  const params = await searchParams;
  const initialFormOpen = params.new === "1";

  return <OperatorsManager initialFormOpen={initialFormOpen} />;
}
