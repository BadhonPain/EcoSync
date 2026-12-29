import { redirect } from "next/navigation";
import { getDashboardPath } from "@/lib/auth-utils";
import { getServerSession } from "@/lib/server-auth";

export const metadata = {
  title: "Redirecting",
};

export default async function AuthContinuePage() {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login?reason=session_expired");
  }

  redirect(getDashboardPath(session.user.role));
}
