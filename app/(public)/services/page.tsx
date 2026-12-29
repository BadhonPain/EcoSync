import {
  ArrowRight,
  BadgeCheck,
  Bell,
  Building2,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  Home,
  Laptop,
  Leaf,
  Recycle,
  Scale,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Services",
  description:
    "Explore EcoSync waste collection and recycling services for households, businesses and communities.",
};

const services = [
  {
    icon: Truck,
    title: "Scheduled waste pickups",
    description:
      "Request a collection for the category and time slot that suits you. Operators review, approve and collect on schedule.",
  },
  {
    icon: Building2,
    title: "Business & commercial collection",
    description:
      "Dependable waste collection for offices, shops and workspaces, with clear records for every pickup and payment.",
  },
  {
    icon: Recycle,
    title: "Sorting & recycling",
    description:
      "Collected materials are separated by type and routed to recycling and composting streams instead of landfill.",
  },
  {
    icon: Laptop,
    title: "Safe e-waste handling",
    description:
      "Small electronics, cables and chargers are collected separately and sent for responsible dismantling and recovery.",
  },
  {
    icon: Scale,
    title: "Transparent weight-based billing",
    description:
      "Your fee is calculated from the actual weight recorded at collection and the category's price per kilogram.",
  },
  {
    icon: Bell,
    title: "Tracking & notifications",
    description:
      "Follow every request from approval to completion and receive updates whenever its status changes.",
  },
];

const supportHighlights = [
  {
    icon: CalendarCheck,
    title: "Flexible scheduling",
    description: "Choose the date and time window that works for you.",
  },
  {
    icon: BadgeCheck,
    title: "Verified operators",
    description: "Only approved operators can manage assigned pickups.",
  },
  {
    icon: CreditCard,
    title: "Secure payments",
    description: "Pay after collection with a complete payment record.",
  },
  {
    icon: Leaf,
    title: "Recycling impact",
    description: "Understand where your sorted materials go next.",
  },
];

export default function ServicesPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="bg-grid-forest pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
        <div className="pointer-events-none absolute -top-24 -right-16 size-96 rounded-full bg-lime-300/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-primary uppercase">
              <Recycle className="size-3.5" />
              EcoSync Services
            </span>
            <h1 className="font-heading mt-5 text-4xl font-bold tracking-tight text-balance sm:text-5xl">
              Waste collection that is{" "}
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent dark:from-emerald-400 dark:to-teal-300">
                clear from start to finish
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              From a single household pickup to ongoing commercial collections,
              EcoSync gives you a simple way to book, track, pay and recycle.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register"
                className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-sm")}
              >
                Request a pickup
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/waste-categories"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 px-5 text-sm"
                )}
              >
                View waste categories
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              What we offer
            </p>
            <h2 className="font-heading mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Everything you need for responsible waste collection
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <div
                key={service.title}
                className="rounded-2xl border border-border/70 bg-card p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
              >
                <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/15 to-lime-300/25 text-primary">
                  <service.icon className="size-5.5" />
                </span>
                <h3 className="font-heading mt-5 text-lg font-bold tracking-tight">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border/60 bg-secondary/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                How pricing works
              </p>
              <h2 className="font-heading mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                Fair pricing based on what is actually collected
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                Every waste category has a published price per kilogram. After
                an operator collects and weighs your waste, your fee is
                calculated from the recorded weight and paid securely through
                your dashboard. No hidden charges, no guesswork.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Price per kg shown on every category",
                  "Fee calculated only after weighing",
                  "Secure payment with a clear record",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm text-foreground/85"
                  >
                    <CheckCircle2 className="mt-0.5 size-4.5 shrink-0 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/waste-categories"
                className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary/80"
              >
                See category prices
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {supportHighlights.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                    <item.icon className="size-5" />
                  </span>
                  <h3 className="font-heading mt-4 text-base font-bold">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-border/70 bg-card p-8 shadow-xs">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white">
                <Home className="size-6" />
              </span>
              <h2 className="font-heading mt-5 text-2xl font-bold">
                For households
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Keep recyclables, organics and e-waste out of general waste with
                convenient pickups that fit around your week.
              </p>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "mt-6 h-10 px-4 text-sm"
                )}
              >
                Get started
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="rounded-3xl border border-border/70 bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950 p-8 text-white shadow-lg">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-white/10 text-lime-300 backdrop-blur">
                <Building2 className="size-6" />
              </span>
              <h2 className="font-heading mt-5 text-2xl font-bold">
                For businesses & communities
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-emerald-50/75">
                Build a cleaner operation with dependable collections, payment
                records and a shared view of your recycling progress.
              </p>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "secondary", size: "lg" }),
                  "mt-6 h-10 bg-lime-300 px-4 text-sm text-emerald-950 hover:bg-lime-200"
                )}
              >
                Create an account
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
