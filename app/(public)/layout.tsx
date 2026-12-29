import type { ReactNode } from "react";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import { getActiveCategories } from "@/lib/categories";

export default async function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { categories } = await getActiveCategories();

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter categories={categories} />
    </div>
  );
}
