import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { requirePageRole } from "@/lib/server-auth";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requirePageRole("admin");

  return (
    <AdminShell
      user={{ name: session.user.name || "Admin", email: session.user.email }}
    >
      {children}
    </AdminShell>
  );
}
