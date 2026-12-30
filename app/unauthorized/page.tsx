import type { Metadata } from "next";
import { Home, LogIn, ShieldX } from "lucide-react";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Unauthorized",
};

export default function UnauthorizedPage() {
  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden">
      <div className="bg-grid-forest pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Brand />
      </header>

      <main className="relative flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div className="animate-fade-up w-full max-w-lg rounded-2xl border border-border/70 bg-card p-8 text-center shadow-2xl shadow-emerald-950/5 sm:p-10 dark:shadow-black/30">
          <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <ShieldX className="size-8" />
          </span>
          <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-amber-700 dark:text-amber-400 uppercase">
            401 — Unauthorized
          </p>
          <h1 className="font-heading mt-2 text-3xl font-bold tracking-tight text-balance">
            Sign in to continue
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            You need to be signed in to access this page. Please sign in with your EcoSync account and try again.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/login" className={cn(buttonVariants({ size: "lg" }), "h-11 rounded-lg px-5 text-sm font-semibold")}>
              <LogIn className="size-4" />
              Sign in
            </Link>
            <Link href="/" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 rounded-lg px-5 text-sm font-medium")}>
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
