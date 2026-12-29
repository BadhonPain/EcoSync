import { redirect } from "next/navigation";
import { NotificationsPanel } from "@/components/notifications/notifications-panel";
import { getServerSession } from "@/lib/server-auth";

export const metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const session = await getServerSession();
  if (!session?.user) redirect("/login?reason=unauthenticated");
  return (
    <section className="relative py-16 sm:py-20">
      <div className="bg-grid-forest pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Inbox</p>
        <h1 className="font-heading mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Notifications</h1>
        <p className="mt-2 text-sm text-muted-foreground">Updates about your requests, pickups, and payments.</p>
        <div className="mt-8">
          <NotificationsPanel />
        </div>
      </div>
    </section>
  );
}
