import type { ReactNode } from "react";
import { requirePageRole } from "@/lib/server-auth";

export default async function CustomerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requirePageRole("customer");
  return children;
}
