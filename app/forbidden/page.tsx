import type { Metadata } from "next";
import { ArrowLeft, Home, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { getDashboardPath, getRoleLabel } from "@/lib/auth-utils";
import { getServerSession } from "@/lib/server-auth";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Access Denied",
};

export default async function ForbiddenPage() {
  const session = await getServerSession();
  const dashboardPath = session?.user
    ? getDashboardPath(session.user.role)
    : "/login";

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden">
      <div className="bg-grid-forest pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Brand />
      </header>

      <main className="relative flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div className="animate-fade-up w-full max-w-lg rounded-2xl border border-border/70 bg-card p-8 text-center shadow-2xl shadow-emerald-950/5 sm:p-10 dark:shadow-black/30">
          <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <ShieldAlert className="size-8" />
          </span>
          <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-destructive uppercase">
            403 — Access denied
          </p>
          <h1 className="font-heading mt-2 text-3xl font-bold tracking-tight text-balance">
            You don&apos;t have access to this page
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {session?.user
              ? `Your account is signed in as a ${getRoleLabel(session.user.role)}. This area is restricted to a different role.`
              : "This area is restricted. Please sign in with an account that has permission to view it."}
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href={dashboardPath}
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 rounded-lg px-5 text-sm font-semibold"
              )}
            >
              {session?.user ? (
                <>
                  <ArrowLeft className="size-4" />
                  Go to my dashboard
                </>
              ) : (
                "Sign in"
              )}
            </Link>
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 rounded-lg px-5 text-sm font-medium"
              )}
            >
              <Home className="size-4" />
              Back to home
            </Link>
          </div>
        </div>
      </main>

      <footer className="relative pb-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} EcoSync. All rights reserved.
      </footer>
    </div>
  );
}
