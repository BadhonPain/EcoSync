import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { auth } from "@/app/lib/auth";
import { getDashboardPath } from "@/lib/auth-utils";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Sign in to EcoSync to request waste pickups, track collections, and manage recycling.",
};

type LoginPageProps = {
  searchParams: Promise<{ reason?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session?.user) {
    redirect(getDashboardPath(session.user.role));
  }

  const params = await searchParams;
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );

  return <LoginForm googleEnabled={googleEnabled} reason={params.reason} />;
}
