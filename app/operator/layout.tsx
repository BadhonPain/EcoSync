import type { ReactNode } from "react";
import { requirePageRole } from "@/lib/server-auth";

export default async function OperatorLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requirePageRole("operator");
  return children;
}
