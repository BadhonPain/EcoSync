import { ArrowRight, ClipboardList, CreditCard, Recycle, UserRound } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { requirePageRole } from "@/lib/server-auth";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Customer Dashboard",
};

export default async function CustomerDashboardPage() {
  const session = await requirePageRole("customer");
  const displayName = session.user.name || "Customer";
  const firstName = displayName.trim().split(/\s+/)[0] || displayName;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Customer workspace
        </p>
        <h1 className="font-heading mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Welcome back, {firstName}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Request a waste pickup, follow every request from submission to
          completion, and keep track of your collections in one place.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-xs">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/15 to-lime-300/25 text-primary">
            <Recycle className="size-5.5" />
          </span>
          <h2 className="font-heading mt-4 text-xl font-bold tracking-tight">
            Request a waste pickup
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Choose the waste categories you want collected, estimate the
            quantities, pick an active service area and confirm your request.
          </p>
          <Link
            href="/dashboard/request-pickup"
            className={cn(buttonVariants({ size: "lg" }), "mt-5 h-10 px-4 text-sm")}
          >
            Request Waste Pickup
            <ArrowRight className="size-4" />
          </Link>
        </section>

        <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-xs">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/15 to-lime-300/25 text-primary">
            <ClipboardList className="size-5.5" />
          </span>
          <h2 className="font-heading mt-4 text-xl font-bold tracking-tight">
            My collection requests
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Search and filter your requests, review estimated fees and follow
            each pickup on its status timeline.
          </p>
          <Link
            href="/dashboard/requests"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "mt-5 h-10 px-4 text-sm"
            )}
          >
            View My Requests
            <ArrowRight className="size-4" />
          </Link>
        </section>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card/70 px-4 py-3 text-sm text-muted-foreground">
          <CreditCard className="size-4 shrink-0 text-primary" />
          Payments and receipts are coming in a future milestone.
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card/70 px-4 py-3 text-sm text-muted-foreground">
          <UserRound className="size-4 shrink-0 text-primary" />
          Profile editing will be available in your account settings soon.
        </div>
      </div>
    </div>
  );
}
