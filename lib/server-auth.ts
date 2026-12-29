import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/app/lib/auth";
import type { UserRole } from "./auth-utils";

export async function getServerSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function requirePageRole(role: UserRole) {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login?reason=unauthenticated");
  }

  if (session.user.role !== role) {
    redirect("/forbidden");
  }

  return session;
}
