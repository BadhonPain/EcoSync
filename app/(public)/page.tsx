import {
  ArrowRight,
  BadgeCheck,
  Bell,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Home,
  Leaf,
  MapPin,
  PackageCheck,
  Recycle,
  Scale,
  ShieldCheck,
  Sparkles,
  Sprout,
  Truck,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { getDashboardPath, isUserRole } from "@/lib/auth-utils";
import {
  formatPricePerKg,
  getActiveCategories,
  type Category,
} from "@/lib/categories";
import { getServerSession } from "@/lib/server-auth";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Smart Waste Collection & Recycling",
  description:
    "EcoSync helps households and businesses request waste pickups, track collections, pay securely and follow their waste from pickup to recycling.",
};

const whyChooseUs = [
  {
    icon: MapPin,
    title: "Real-time pickup tracking",
    description:
      "Follow every request from submission to approval, collection, payment and final recycling.",
  },
  {
    icon: Scale,
    title: "Fair, weight-based pricing",
    description:
      "Pay only for the waste actually collected, with fees clearly calculated from each category's price per kg.",
  },
  {
    icon: ShieldCheck,
    title: "Verified operators",
    description:
      "Role-based access ensures only approved operators can review and manage assigned pickups.",
  },
  {
    icon: CreditCard,
    title: "Secure digital payments",
    description:
      "Complete payment after collection and keep a clear, accessible record of every transaction.",
  },
  {
    icon: Leaf,
    title: "Visible recycling impact",
    description:
      "See how your sorted waste is routed into recycling and composting instead of landfill.",
  },
  {
    icon: Bell,
    title: "Updates that keep you informed",
    description:
      "Receive in-app notifications for request approvals, pickup schedules and payment confirmations.",
  },
];

const howItWorks = [
  {
    icon: CalendarCheck,
    title: "Request a pickup",
    description:
      "Choose a waste category, preferred date and time slot from your dashboard.",
  },
  {
    icon: BadgeCheck,
    title: "Operator approval",
    description:
      "An operator reviews your request and confirms the collection schedule.",
  },
  {
    icon: Truck,
    title: "Collect & weigh",
    description:
      "Our operator collects the waste at your door and records its actual weight.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    description:
      "Your fee is calculated from the recorded weight and paid securely online.",
  },
  {
    icon: Recycle,
    title: "Sort & recycle",
    description:
      "Materials are sorted and sent to responsible recycling and composting streams.",
  },
];

const awarenessTips = [
  {
    icon: CheckCircle2,
    title: "Rinse and dry recyclables",
    description:
      "Food residue can contaminate a whole batch of paper or plastic. A quick rinse makes recycling far more effective.",
  },
  {
    icon: Sprout,
    title: "Keep organics separate",
    description:
      "Fruit and vegetable scraps, tea bags and garden trimmings can become nutrient-rich compost.",
  },
  {
    icon: PackageCheck,
    title: "Flatten boxes and crush cans",
    description:
      "Flattening cardboard and rinsing cans saves space and helps operators sort materials faster.",
  },
  {
    icon: ShieldCheck,
    title: "Handle e-waste with care",
    description:
      "Never toss batteries or small electronics in general waste. Book a separate e-waste pickup so they are processed safely.",
  },
];

const awarenessFacts = [
  {
    stat: "95%",
    label: "less energy is needed to recycle aluminium compared with producing it from raw material.",
  },
  {
    stat: "5–7×",
    label: "is how many times paper fibres can typically be recycled before they become too short.",
  },
  {
    stat: "Endless",
    label: "recycling cycles are possible for glass without any loss of quality.",
  },
];

const audiences = [
  {
    icon: Home,
    title: "Households",
    description:
      "Make everyday recycling effortless with scheduled pickups and a clear view of what you have diverted from landfill.",
    points: [
      "Separate categories made simple",
      "Upfront price per kg for every category",
      "Pickup reminders and status updates",
    ],
  },
  {
    icon: Building2,
    title: "Businesses",
    description:
      "Keep your workplace compliant and sustainable with dependable collections, records and transparent billing.",
    points: [
      "Recurring collection requests",
      "Payment records for every pickup",
      "Dedicated support for waste separation",
    ],
  },
  {
    icon: Users,
    title: "Communities",
    description:
      "Coordinate clean-ups, recycling drives and awareness activities with a shared platform for organisers and volunteers.",
    points: [
      "Group requests for collection drives",
      "Track progress towards cleaner spaces",
      "Share recycling awareness resources",
    ],
  },
];

const faqs = [
  {
    question: "How do I schedule a waste pickup?",
    answer:
      "Create a free account, open your dashboard, choose a waste category, select a convenient date and time slot, and submit your request. An operator will review it and confirm the schedule.",
  },
  {
    question: "How is the collection fee calculated?",
    answer:
      "Each waste category has a clear price per kilogram. After your waste is collected and weighed, your fee is calculated from the actual weight recorded by the operator, and you pay securely through your dashboard.",
  },
  {
    question: "Which waste categories can I book?",
    answer:
      "The categories shown on this page are loaded live from the platform. They currently include organic waste, plastic, paper and cardboard, glass, metal and e-waste, with more categories added as the service grows.",
  },
  {
    question: "Can my business use EcoSync?",
    answer:
      "Yes. Businesses can request pickups, track collections and keep payment records in one place. Create an account and choose the pickup schedule that suits your operations.",
  },
  {
    question: "What happens to my waste after collection?",
    answer:
      "Collected waste is sorted by material type. Recyclables are sent to recycling partners, organic waste is composted, and e-waste is handled separately for safe dismantling and recovery.",
  },
  {
    question: "How can I track the progress of my request?",
    answer:
      "Your dashboard shows the current status of every request — from pending approval through collection, payment and completion — and you receive notifications when something changes.",
  },
];

function CategoryCard({ category }: { category: Category }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg">
      <div className="relative h-44 overflow-hidden bg-secondary">
        <Image
          src={category.image}
          alt={`${category.name} category`}
          fill
          unoptimized
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 92vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/50 via-transparent to-transparent" />
        <span className="absolute top-4 right-4 rounded-full border border-white/30 bg-emerald-950/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
          {formatPricePerKg(category.pricePerKg)}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-heading text-lg font-bold tracking-tight">
          {category.name}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {category.shortDescription}
        </p>
        {category.acceptedExamples.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {category.acceptedExamples.slice(0, 2).map((example) => (
              <span
                key={example}
                className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-secondary-foreground"
              >
                {example}
              </span>
            ))}
            {category.acceptedExamples.length > 2 && (
              <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                +{category.acceptedExamples.length - 2} more
              </span>
            )}
          </div>
        )}
        <Link
          href={`/waste-categories#${category.slug}`}
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary/80"
        >
          View category details
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </article>
  );
}

export default async function HomePage() {
  const [categoriesResult, session] = await Promise.all([
    getActiveCategories(),
    getServerSession().catch(() => null),
  ]);
  const { categories, unavailable } = categoriesResult;

  const sessionUser = session?.user ?? null;
  const role =
    sessionUser && isUserRole(sessionUser.role) ? sessionUser.role : null;
  const dashboardHref = sessionUser ? getDashboardPath(role) : null;
  const pickupHref =
    role === "customer" ? "/dashboard/request-pickup" : dashboardHref ?? "/login";
  const primaryCtaLabel = sessionUser ? "Request Waste Pickup" : "Request Waste Pickup";

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="bg-grid-forest pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <div className="pointer-events-none absolute -top-32 -left-24 size-[28rem] rounded-full bg-emerald-400/15 blur-3xl" />
        <div className="pointer-events-none absolute top-10 right-0 size-[26rem] rounded-full bg-lime-300/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-primary uppercase">
              <Sparkles className="size-3.5" />
              Smart Waste Collection & Recycling
            </span>
            <h1 className="font-heading mt-6 text-4xl leading-[1.06] font-bold tracking-tight text-balance sm:text-5xl xl:text-6xl">
              Turn everyday waste into a{" "}
              <span className="bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 bg-clip-text text-transparent dark:from-emerald-400 dark:via-lime-300 dark:to-teal-300">
                cleaner tomorrow.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              EcoSync connects your household or business with verified waste
              operators. Request a pickup, track every step, pay only for the
              weight collected, and see your waste move from door to recycling.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href={pickupHref}
                className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-sm")}
              >
                {primaryCtaLabel}
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/services"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 px-5 text-sm"
                )}
              >
                Explore Services
              </Link>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-muted-foreground">
              {[
                "Real-time status tracking",
                "Weight-based pricing",
                "Verified operators",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-primary" />
                  {item}
                </li>
              ))}
            </ul>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-border/70 pt-6">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Active categories
                </dt>
                <dd className="font-heading mt-1 text-2xl font-bold text-foreground">
                  {unavailable ? "—" : categories.length}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Simple pickup steps
                </dt>
                <dd className="font-heading mt-1 text-2xl font-bold text-foreground">
                  5
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Dedicated portals
                </dt>
                <dd className="font-heading mt-1 text-2xl font-bold text-foreground">
                  3
                </dd>
              </div>
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-md animate-fade-up [animation-delay:120ms]">
            <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-emerald-500/25 via-lime-300/25 to-teal-500/20 blur-2xl" />

            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950 p-6 text-white shadow-2xl">
              <div className="bg-grid-soft pointer-events-none absolute inset-0 opacity-50" />
              <div className="pointer-events-none absolute -top-16 -right-12 size-48 rounded-full bg-lime-400/20 blur-3xl" />

              <div className="relative flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-emerald-100/60 uppercase">
                    Pickup overview
                  </p>
                  <p className="font-heading mt-1 text-lg font-bold">
                    Next collection
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-lime-300/30 bg-lime-300/15 px-2.5 py-1 text-[11px] font-semibold text-lime-200">
                  <span className="size-1.5 rounded-full bg-lime-300" />
                  Confirmed
                </span>
              </div>

              <div className="relative mt-6 space-y-3">
                {[
                  {
                    icon: PackageCheck,
                    label: "Request submitted",
                    detail: "Plastic · 2 bags",
                    done: true,
                  },
                  {
                    icon: BadgeCheck,
                    label: "Operator approved",
                    detail: "Assigned to verified operator",
                    done: true,
                  },
                  {
                    icon: Truck,
                    label: "Pickup & weighing",
                    detail: "Scheduled for tomorrow, 9:00 AM",
                    done: false,
                  },
                  {
                    icon: Recycle,
                    label: "Sorted & recycled",
                    detail: "Tracked to recycling partner",
                    done: false,
                  },
                ].map((step) => (
                  <div
                    key={step.label}
                    className={cn(
                      "flex items-center gap-3.5 rounded-2xl border p-3.5 transition-colors",
                      step.done
                        ? "border-lime-300/20 bg-white/10"
                        : "border-white/10 bg-white/5"
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-xl",
                        step.done
                          ? "bg-lime-300 text-emerald-950"
                          : "bg-white/10 text-emerald-100/80"
                      )}
                    >
                      <step.icon className="size-4.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{step.label}</p>
                      <p className="truncate text-xs text-emerald-100/65">
                        {step.detail}
                      </p>
                    </div>
                    {step.done && (
                      <CheckCircle2 className="size-4 shrink-0 text-lime-300" />
                    )}
                  </div>
                ))}
              </div>

              <div className="relative mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-emerald-100/60 uppercase">
                    Recorded weight
                  </p>
                  <p className="font-heading mt-1 text-2xl font-bold">12.5 kg</p>
                  <p className="mt-0.5 text-[11px] text-emerald-100/60">
                    Weight-based fee
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-emerald-100/60 uppercase">
                    Payment
                  </p>
                  <p className="font-heading mt-1 text-2xl font-bold">Secure</p>
                  <p className="mt-0.5 text-[11px] text-emerald-100/60">
                    Paid after collection
                  </p>
                </div>
              </div>
            </div>

            <div className="animate-float-slow absolute -top-5 -right-3 hidden rounded-2xl border border-border/70 bg-card p-3 shadow-xl sm:flex sm:items-center sm:gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/15 text-primary">
                <BadgeCheck className="size-5" />
              </span>
              <div>
                <p className="text-xs font-semibold">Verified operator</p>
                <p className="text-[11px] text-muted-foreground">Assigned nearby</p>
              </div>
            </div>

            <div className="animate-float-slower absolute -bottom-6 -left-4 hidden rounded-2xl border border-border/70 bg-card p-3 shadow-xl sm:flex sm:items-center sm:gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-lime-400/25 text-primary">
                <Leaf className="size-5" />
              </span>
              <div>
                <p className="text-xs font-semibold">Recycling impact</p>
                <p className="text-[11px] text-muted-foreground">
                  Tracked end to end
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic active categories */}
      <section id="categories" className="relative py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                What we collect
              </p>
              <h2 className="font-heading mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                Active waste categories
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                Every category below is loaded live from the EcoSync platform.
                Choose a category to see accepted materials and the current
                price per kilogram.
              </p>
            </div>
            <Link
              href="/waste-categories"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 shrink-0 px-4"
              )}
            >
              Explore all categories
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {categories.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {categories.slice(0, 6).map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          ) : (
            <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/70 px-6 py-14 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
                <Recycle className="size-7" />
              </span>
              <h3 className="font-heading mt-5 text-lg font-bold">
                {unavailable
                  ? "Categories are temporarily unavailable"
                  : "No active categories yet"}
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                {unavailable
                  ? "We could not reach the EcoSync service just now. Please refresh in a moment or check back soon."
                  : "Our team is preparing the next set of waste categories. Please check back soon."}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Why choose us / About */}
      <section
        id="about"
        className="relative border-y border-border/60 bg-secondary/40 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              Why choose us
            </p>
            <h2 className="font-heading mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              A waste service built on clarity and trust
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              EcoSync brings customers, operators and administrators onto one
              accountable platform — so every pickup is easy to request, simple
              to track and fair to pay for.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {whyChooseUs.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-border/70 bg-card p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
              >
                <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/15 to-lime-300/25 text-primary transition-transform duration-300 group-hover:scale-105">
                  <feature.icon className="size-5.5" />
                </span>
                <h3 className="font-heading mt-5 text-lg font-bold tracking-tight">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              How it works
            </p>
            <h2 className="font-heading mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              From your doorstep to recycling in five steps
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              One clear flow for every pickup. You always know what happens
              next, who is handling your waste and what it costs.
            </p>
          </div>

          <ol className="relative mt-14 grid gap-6 md:grid-cols-3 lg:grid-cols-5">
            <div className="pointer-events-none absolute top-7 right-[10%] left-[10%] hidden h-px bg-gradient-to-r from-transparent via-primary/35 to-transparent lg:block" />
            {howItWorks.map((step, index) => (
              <li
                key={step.title}
                className="relative rounded-2xl border border-border/70 bg-card p-5 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md shadow-emerald-900/15">
                    <step.icon className="size-5.5" />
                  </span>
                  <span className="font-heading text-3xl font-bold text-primary/15">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="font-heading mt-4 text-base font-bold">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex justify-center">
            <Link
              href={pickupHref}
              className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-sm")}
            >
              Start your first request
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Recycling awareness */}
      <section
        id="recycling-awareness"
        className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950 py-20 text-white sm:py-24"
      >
        <div className="bg-grid-soft pointer-events-none absolute inset-0 opacity-40" />
        <div className="pointer-events-none absolute -top-24 -right-20 size-96 rounded-full bg-lime-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-teal-400/15 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-lime-200 uppercase backdrop-blur">
              <Leaf className="size-3.5" />
              Recycling awareness
            </span>
            <h2 className="font-heading mt-5 text-3xl font-bold tracking-tight text-balance text-white sm:text-4xl">
              Small habits at home create a big difference
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-emerald-50/75">
              Recycling works best when waste is separated correctly before it
              reaches the truck. A few simple habits keep materials clean,
              valuable and ready for their next life.
            </p>

            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {awarenessTips.map((tip) => (
                <li
                  key={tip.title}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur"
                >
                  <span className="flex size-9 items-center justify-center rounded-xl bg-lime-300/15 text-lime-300">
                    <tip.icon className="size-4.5" />
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-white">
                    {tip.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-emerald-50/65">
                    {tip.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-center gap-4">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-emerald-100/60 uppercase">
              Did you know?
            </p>
            {awarenessFacts.map((fact) => (
              <div
                key={fact.stat}
                className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm transition-colors hover:bg-white/10"
              >
                <p className="font-heading text-3xl font-bold text-lime-300">
                  {fact.stat}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-emerald-50/75">
                  {fact.label}
                </p>
              </div>
            ))}
            <Link
              href="/waste-categories"
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-lime-300 transition-colors hover:text-lime-200"
            >
              See what each category accepts
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              Made for everyone
            </p>
            <h2 className="font-heading mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              One platform for homes, businesses and communities
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Whether you are clearing a kitchen, managing a workplace or
              organising a neighbourhood cleanup, EcoSync adapts to how you
              generate waste.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {audiences.map((audience) => (
              <div
                key={audience.title}
                className="relative overflow-hidden rounded-3xl border border-border/70 bg-card p-7 shadow-xs"
              >
                <div className="pointer-events-none absolute -top-10 -right-10 size-32 rounded-full bg-primary/10 blur-2xl" />
                <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-md shadow-emerald-900/15">
                  <audience.icon className="size-6" />
                </span>
                <h3 className="font-heading mt-5 text-xl font-bold">
                  {audience.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {audience.description}
                </p>
                <ul className="mt-5 space-y-2.5">
                  {audience.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-foreground/85"
                    >
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-border/60 bg-secondary/40 py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              Frequently asked
            </p>
            <h2 className="font-heading mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Questions, answered
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Everything you need to know before booking your first pickup.
              Still unsure? Our support team is happy to help.
            </p>
            <Link
              href="mailto:support@ecosync.com"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary/80"
            >
              Contact support
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="space-y-3">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-border/70 bg-card px-5 py-4 shadow-xs open:border-primary/25 open:shadow-sm"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-foreground marker:hidden">
                  {faq.question}
                  <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-600 via-green-600 to-teal-700 px-6 py-12 text-center text-white shadow-xl sm:px-12 sm:py-16">
            <div className="bg-grid-soft pointer-events-none absolute inset-0 opacity-40" />
            <div className="pointer-events-none absolute -top-20 -left-10 size-64 rounded-full bg-lime-300/25 blur-3xl" />
            <div className="pointer-events-none absolute -right-10 -bottom-20 size-64 rounded-full bg-emerald-300/20 blur-3xl" />

            <div className="relative mx-auto max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-lime-100 uppercase backdrop-blur">
                <Recycle className="size-3.5" />
                Ready when you are
              </span>
              <h2 className="font-heading mt-5 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                Ready to turn your waste into a resource?
              </h2>
              <p className="mt-4 text-base leading-relaxed text-emerald-50/85">
                Join EcoSync today, schedule a pickup in minutes and follow your
                waste all the way to recycling.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href={dashboardHref ?? "/register"}
                  className={cn(
                    buttonVariants({ variant: "secondary", size: "lg" }),
                    "h-11 bg-white px-5 text-sm text-emerald-900 hover:bg-lime-50"
                  )}
                >
                  {dashboardHref ? "Go to your dashboard" : "Create a free account"}
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/services"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-11 border-white/30 bg-white/10 px-5 text-sm text-white hover:bg-white/20 hover:text-white"
                  )}
                >
                  Browse services
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
