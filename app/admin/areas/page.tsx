import { AreasManager } from "@/components/admin/areas-manager";

export const metadata = {
  title: "Manage Service Areas",
};

export default async function AdminAreasPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string | string[] }>;
}) {
  const params = await searchParams;
  const initialFormOpen = params.new === "1";

  return <AreasManager initialFormOpen={initialFormOpen} />;
}
