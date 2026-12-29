import { getServerSession } from "@/lib/server-auth";
import { getDashboardPath, isUserRole } from "@/lib/auth-utils";
import { PublicNavbar, type PublicUser } from "./public-navbar";

export async function SiteHeader() {
  let user: PublicUser | null = null;

  try {
    const session = await getServerSession();
    if (session?.user) {
      const role = isUserRole(session.user.role) ? session.user.role : "customer";
      user = {
        name: session.user.name || "EcoSync member",
        email: session.user.email,
        role,
        dashboardHref: getDashboardPath(role),
        image: (session.user as { image?: string | null }).image ?? null,
      };
    }
  } catch {
    user = null;
  }

  return <PublicNavbar user={user} />;
}
