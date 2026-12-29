import { ArrowRight, CheckCircle2, Leaf, Recycle } from "lucide-react";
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
  title: "Waste Categories",
  description:
    "Browse active waste categories, accepted materials and price per kilogram on EcoSync.",
};

function CategoryDetail({
  category,
  pickupHref,
}: {
  category: Category;
  pickupHref: string;
}) {
  return (
    <article
      id={category.slug}
      className="scroll-mt-28 overflow-hidden rounded-3xl border border-border/70 bg-card shadow-xs"
    >
      <div className="grid lg:grid-cols-[0.85fr_1.15fr]">
        <div className="relative min-h-60 overflow-hidden bg-secondary">
          <Image
            src={category.image}
            alt={`${category.name} category`}
            fill
            unoptimized
            sizes="(min-width: 1024px) 420px, 100vw"
            className="object-cover"
          />
          <span className="absolute top-4 left-4 rounded-full border border-white/30 bg-emerald-950/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
            {formatPricePerKg(category.pricePerKg)}
          </span>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-2xl font-bold tracking-tight">
              {category.name}
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
              <Leaf className="size-3.5" />
              Active
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {category.description}
          </p>

          {category.acceptedExamples.length > 0 && (
            <div className="mt-6">
              <h3 className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                Accepted materials
              </h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {category.acceptedExamples.map((example) => (
                  <li
                    key={example}
                    className="flex items-start gap-2 rounded-xl bg-secondary/70 px-3 py-2 text-sm text-secondary-foreground"
                  >
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    {example}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              href={pickupHref}
              className={cn(buttonVariants({ size: "lg" }), "h-10 px-4 text-sm")}
            >
              Request this pickup
              <ArrowRight className="size-4" />
            </Link>
            <p className="text-xs text-muted-foreground">
              Billed per kg after collection is weighed.
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

export default async function WasteCategoriesPage() {
  const [{ categories, unavailable }, session] = await Promise.all([
    getActiveCategories(),
    getServerSession().catch(() => null),
  ]);

  const sessionUser = session?.user ?? null;
  const role =
    sessionUser && isUserRole(sessionUser.role) ? sessionUser.role : null;
  const pickupHref =
    role === "customer"
      ? "/dashboard/request-pickup"
      : sessionUser
        ? getDashboardPath(role)
        : "/register";

  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="bg-grid-forest pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
        <div className="pointer-events-none absolute -top-24 -left-20 size-96 rounded-full bg-emerald-400/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-primary uppercase">
              <Recycle className="size-3.5" />
              Waste Categories
            </span>
            <h1 className="font-heading mt-5 text-4xl font-bold tracking-tight text-balance sm:text-5xl">
              Sort smarter.{" "}
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent dark:from-emerald-400 dark:to-teal-300">
                Recycle better.
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Explore the waste categories currently active on EcoSync, see
              exactly what each one accepts and check the price per kilogram
              before you book.
            </p>
          </div>

          {categories.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`#${category.slug}`}
                  className="rounded-full border border-border/70 bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-xs transition-colors hover:border-primary/30 hover:text-foreground"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {categories.length > 0 ? (
            <div className="space-y-8">
              {categories.map((category) => (
                <CategoryDetail
                  key={category.id}
                  category={category}
                  pickupHref={pickupHref}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card/70 px-6 py-16 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
                <Recycle className="size-7" />
              </span>
              <h2 className="font-heading mt-5 text-xl font-bold">
                {unavailable
                  ? "Categories are temporarily unavailable"
                  : "No active categories yet"}
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                {unavailable
                  ? "We could not reach the EcoSync service right now. Please refresh the page in a moment."
                  : "The team is preparing categories for collection. Please check back soon."}
              </p>
              <Link
                href="/"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "mt-6 h-10 px-4 text-sm"
                )}
              >
                Back to home
              </Link>
            </div>
          )}

          <div className="mt-12 rounded-2xl border border-border/70 bg-secondary/50 p-6 text-center">
            <h2 className="font-heading text-lg font-bold">
              Not sure which category your waste belongs to?
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              When you create a pickup request you can add a short note about
              the items you are disposing of. An operator will review it before
              confirming the collection.
            </p>
            <Link
              href={pickupHref}
              className={cn(
                buttonVariants({ size: "lg" }),
                "mt-5 h-10 px-4 text-sm"
              )}
            >
              {sessionUser ? "Go to dashboard" : "Create an account"}
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
