import { CategoriesManager } from "@/components/admin/categories-manager";

export const metadata = {
  title: "Manage Waste Categories",
};

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string | string[] }>;
}) {
  const params = await searchParams;
  const initialFormOpen = params.new === "1";

  return <CategoriesManager initialFormOpen={initialFormOpen} />;
}
