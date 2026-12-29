import type { ReactNode } from "react";
import { CustomerShell } from "@/components/customer/customer-shell";
import { requirePageRole } from "@/lib/server-auth";

export default async function CustomerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requirePageRole("customer");

  return (
    <CustomerShell
      user={{
        name: session.user.name || "Customer",
        email: session.user.email,
      }}
    >
      {children}
    </CustomerShell>
  );
}
