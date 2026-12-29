import type { ReactNode } from "react";
import { requirePageRole } from "@/lib/server-auth";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requirePageRole("admin");
  return children;
}
