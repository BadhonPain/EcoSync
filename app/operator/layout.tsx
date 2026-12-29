import type { ReactNode } from "react";
import { OperatorShell } from "@/components/operator/operator-shell";
import { requirePageRole } from "@/lib/server-auth";

export default async function OperatorLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requirePageRole("operator");
  return (
    <OperatorShell user={{ name: session.user.name, email: session.user.email }}>
      {children}
    </OperatorShell>
  );
}
