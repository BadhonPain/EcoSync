"use client";

import { useEffect } from "react";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import Link from "next/link";
import { Brand } from "@/components/brand";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app-error]", error);
  }, [error]);

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden">
      <div className="bg-grid-forest pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Brand />
      </header>
      <main className="relative flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div className="animate-fade-up w-full max-w-lg rounded-2xl border border-border/70 bg-card p-8 text-center shadow-2xl shadow-emerald-950/5 sm:p-10 dark:shadow-black/30">
          <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertTriangle className="size-8" />
          </span>
          <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-destructive uppercase">
            500 — Something went wrong
          </p>
          <h1 className="font-heading mt-2 text-3xl font-bold tracking-tight text-balance">
            We couldn&apos;t load this page
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            An unexpected error happened. You can try again, or go back home if the problem continues.
          </p>
          {error?.digest ? (
            <p className="mt-3 text-xs text-muted-foreground">Error reference: {error.digest}</p>
          ) : null}
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              <RotateCcw className="size-4" />
              Try again
            </button>
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-5 text-sm font-medium transition hover:bg-secondary"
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
