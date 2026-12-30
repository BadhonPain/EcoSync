import type { Metadata } from "next";
import { ArrowLeft, Home, SearchX } from "lucide-react";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Page Not Found" };

export default function NotFound() {
  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden">
      <div className="bg-grid-forest pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Brand />
      </header>
      <main className="relative flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div className="animate-fade-up w-full max-w-lg rounded-2xl border border-border/70 bg-card p-8 text-center shadow-2xl shadow-emerald-950/5 sm:p-10 dark:shadow-black/30">
          <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <SearchX className="size-8" />
          </span>
          <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-primary uppercase">
            404 — Page not found
          </p>
          <h1 className="font-heading mt-2 text-3xl font-bold tracking-tight text-balance">
            This page doesn&apos;t exist
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            The page you&apos;re looking for may have been moved, removed, or the link might be incorrect.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/" className={cn(buttonVariants({ size: "lg" }), "h-11 rounded-lg px-5 text-sm font-semibold")}>
              <Home className="size-4" />
              Back to home
            </Link>
            <Link href="/services" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 rounded-lg px-5 text-sm font-medium")}>
              <ArrowLeft className="size-4" />
              Explore services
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
