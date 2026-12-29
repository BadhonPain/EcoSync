import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/register-form";
import { auth } from "@/app/lib/auth";
import { getDashboardPath } from "@/lib/auth-utils";

export const metadata: Metadata = {
  title: "Create account",
  description:
    "Create your free EcoSync customer account and start scheduling waste collection.",
};

export default async function RegisterPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session?.user) {
    redirect(getDashboardPath(session.user.role));
  }

  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );

  return <RegisterForm googleEnabled={googleEnabled} />;
}
