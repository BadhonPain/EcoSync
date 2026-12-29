import { CheckCircle2, Mail, Phone, ShieldCheck, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Brand } from "@/components/brand";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { ApiCheck } from "@/components/dashboard/api-check";
import { Card, CardContent } from "@/components/ui/card";
import { getRoleLabel, type UserRole } from "@/lib/auth-utils";

type WorkspacePlaceholderProps = {
  user: {
    name: string;
    email: string;
    phoneNumber?: string | null;
    role?: string | null;
  };
  role: UserRole;
  endpoint: string;
  icon: LucideIcon;
  title: string;
  description: string;
  nextUp: string;
};

export function WorkspacePlaceholder({
  user,
  role,
  endpoint,
  icon: Icon,
  title,
  description,
  nextUp,
}: WorkspacePlaceholderProps) {
  const firstName = user.name.trim().split(/\s+/)[0] || user.name;

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden">
      <div className="bg-grid-forest pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_78%)]" />
      <div className="pointer-events-none absolute -top-32 right-0 size-96 rounded-full bg-primary/10 blur-3xl" />

      <header className="relative border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Brand />
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm leading-tight font-semibold">{user.name}</p>
              <p className="text-xs text-muted-foreground">
                {getRoleLabel(role)}
              </p>
            </div>
            <SignOutButton size="sm" className="h-9" />
          </div>
        </div>
      </header>

      <main className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-5 py-10 sm:px-8">
        <Card className="[--card-spacing:--spacing(6)] animate-fade-up overflow-hidden border border-border/70 shadow-2xl shadow-emerald-950/5 dark:shadow-black/30">
          <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-lime-400 to-teal-500" />
          <CardContent className="pt-2">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-teal-700 text-primary-foreground shadow-lg shadow-primary/20">
                <Icon className="size-7" />
              </span>
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary/10 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-primary uppercase">
                  <Sparkles className="size-3.5" />
                  {title}
                </span>
                <h1 className="font-heading mt-3 text-2xl font-bold tracking-tight text-balance sm:text-3xl">
                  Welcome, {firstName}!
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {description}
                </p>
              </div>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
                <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <Mail className="size-3.5" />
                  Email
                </div>
                <p className="mt-1.5 truncate text-sm font-semibold">
                  {user.email}
                </p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
                <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <Phone className="size-3.5" />
                  Phone
                </div>
                <p className="mt-1.5 text-sm font-semibold">
                  {user.phoneNumber || "Not provided"}
                </p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
                <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <ShieldCheck className="size-3.5" />
                  Account role
                </div>
                <p className="mt-1.5 text-sm font-semibold">
                  {getRoleLabel(role)}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <ApiCheck endpoint={endpoint} />
            </div>

            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-border/70 bg-background/60 px-4 py-3 text-sm text-muted-foreground">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                <span className="font-medium text-foreground">
                  Authentication &amp; role-based access are active.
                </span>{" "}
                {nextUp}
              </span>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
