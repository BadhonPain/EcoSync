import { ArrowRight, LayoutDashboard, Mail, Phone, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { CustomerPaymentHistory } from "@/components/profile/payment-history";
import { ProfileEditor } from "@/components/profile/profile-editor";
import { buttonVariants } from "@/components/ui/button";
import { getDashboardPath, getRoleLabel, isUserRole } from "@/lib/auth-utils";
import { getServerSession } from "@/lib/server-auth";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Profile",
  description: "View your EcoSync account details.",
};

export default async function ProfilePage() {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/login?reason=unauthenticated");
  }

  const user = session.user as typeof session.user & {
    phoneNumber?: string | null;
  };
  const role = isUserRole(user.role) ? user.role : "customer";
  const dashboardHref = getDashboardPath(role);

  return (
    <section className="relative py-16 sm:py-20">
      <div className="bg-grid-forest pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
      <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Your account
        </p>
        <h1 className="font-heading mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Profile
        </h1>

        <div className="mt-8 rounded-3xl border border-border/70 bg-card p-6 shadow-xs sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              {(user as { image?: string | null }).image ? (
                <img
                  src={(user as { image?: string | null }).image as string}
                  alt={user.name || "Profile"}
                  className="size-14 rounded-2xl border border-border/70 object-cover"
                />
              ) : (
                <span className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-lg font-bold text-white">
                  {(user.name || "E")
                    .split(/\s+/)
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((part) => part[0]?.toUpperCase())
                    .join("")}
                </span>
              )}
              <div>
                <h2 className="font-heading text-xl font-bold">{user.name}</h2>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <ShieldCheck className="size-3.5" />
              {getRoleLabel(role)}
            </span>
          </div>

          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-secondary/60 p-4">
              <dt className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <UserRound className="size-3.5" />
                Full name
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-foreground">
                {user.name}
              </dd>
            </div>
            <div className="rounded-2xl bg-secondary/60 p-4">
              <dt className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <Mail className="size-3.5" />
                Email address
              </dt>
              <dd className="mt-1.5 text-sm font-medium break-all text-foreground">
                {user.email}
              </dd>
            </div>
            <div className="rounded-2xl bg-secondary/60 p-4">
              <dt className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <Phone className="size-3.5" />
                Phone number
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-foreground">
                {user.phoneNumber || "Not provided"}
              </dd>
            </div>
            <div className="rounded-2xl bg-secondary/60 p-4">
              <dt className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <ShieldCheck className="size-3.5" />
                Account role
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-foreground">
                {getRoleLabel(role)}
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-col gap-3 border-t border-border/70 pt-6 sm:flex-row sm:items-center">
            <Link
              href={dashboardHref}
              className={cn(buttonVariants({ size: "lg" }), "h-10 px-4 text-sm")}
            >
              <LayoutDashboard className="size-4" />
              Go to dashboard
              <ArrowRight className="size-4" />
            </Link>
            <SignOutButton size="lg" className="h-10 px-4 text-sm" />
          </div>
        </div>

        <ProfileEditor initialUser={{ name: user.name || "", email: user.email || "", phoneNumber: user.phoneNumber ?? null, image: (user as { image?: string | null }).image ?? null, role }} />
        {role === "customer" && <CustomerPaymentHistory />}
      </div>
    </section>
  );
}
