import {
  ArrowLeft,
  CalendarClock,
  Recycle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { ReactNode } from "react";
import Link from "next/link";
import { Brand } from "@/components/brand";

const highlights = [
  {
    icon: CalendarClock,
    title: "Pickup on your schedule",
    description: "Choose a category, date, and time slot that works for you.",
  },
  {
    icon: Recycle,
    title: "Transparent recycling impact",
    description: "See exactly how your waste is collected, sorted, and recycled.",
  },
  {
    icon: ShieldCheck,
    title: "Secure payments and records",
    description: "Pay only after collection, with a verified fee calculated from actual weight.",
  },
];

const steps = ["Request", "Approve", "Collect", "Pay", "Recycle"];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="bg-grid-soft pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-lime-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 size-[28rem] rounded-full bg-teal-400/20 blur-3xl" />

        <div className="relative">
          <Brand tone="light" />
        </div>

        <div className="relative max-w-xl py-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] uppercase backdrop-blur">
            <Sparkles className="size-3.5 text-lime-300" />
            Smart Waste Collection & Recycling
          </span>
          <h1 className="font-heading mt-6 text-4xl leading-[1.08] font-bold tracking-tight text-balance xl:text-5xl">
            A cleaner city starts with{" "}
            <span className="text-lime-300">one pickup.</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-emerald-50/80">
            Schedule waste collection, follow every step from pickup to
            recycling, and see the difference you make — all in one place.
          </p>

          <ul className="mt-9 space-y-4">
            {highlights.map((item) => (
              <li key={item.title} className="flex items-start gap-3.5">
                <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-lime-300 backdrop-blur">
                  <item.icon className="size-5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-white">
                    {item.title}
                  </span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-emerald-50/70">
                    {item.description}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
          <p className="text-[10px] font-semibold tracking-[0.2em] text-emerald-100/60 uppercase">
            How EcoSync works
          </p>
          <ol className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-emerald-50/85">
            {steps.map((step, index) => (
              <li key={step} className="flex min-w-0 items-center gap-1.5">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-lime-300/90 text-[10px] font-bold text-emerald-950">
                  {index + 1}
                </span>
                <span className="truncate">{step}</span>
                {index < steps.length - 1 && (
                  <span className="mx-0.5 text-emerald-200/30">→</span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </aside>

      <main className="relative flex min-h-svh flex-col overflow-hidden bg-background">
        <div className="bg-grid-forest pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />

        <div className="relative flex items-center justify-between px-5 py-5 sm:px-8 lg:justify-end">
          <Brand className="lg:hidden" />
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/80 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-xs transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to home
          </Link>
        </div>

        <div className="relative flex flex-1 items-center justify-center px-5 py-6 sm:px-8">
          {children}
        </div>

        <footer className="relative px-5 pb-6 text-center text-xs text-muted-foreground sm:px-8">
          © {new Date().getFullYear()} EcoSync. Building cleaner communities
          together.
        </footer>
      </main>
    </div>
  );
}
