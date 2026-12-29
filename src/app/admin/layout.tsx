import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { NavigationGuard } from "@/components/admin/navigation-guard";
import { CurrentSection } from "@/components/admin/current-section";
import { ThemeToggle } from "@/components/admin/theme-toggle";
import { UserMenu } from "@/components/admin/user-menu";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getActor } from "@/lib/auth/session";
import { listSites } from "@/lib/repositories/sites";

export const metadata: Metadata = {
  title: "Panel – Page CMS",
  robots: { index: false },
};

// Layout tylko wyświetla dane konta. Dostępu pilnuje `requireActor`
// na każdej stronie panelu.
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const [actor, cookieStore] = await Promise.all([getActor(), cookies()]);
  const sites = (actor ? await listSites(actor) : []).map(({ id, name }) => ({
    id,
    name,
  }));
  // Klient z jedną witryną trafia od razu do niej, więc nie potrzebuje listy.
  const showSites = actor?.role === "admin" || sites.length > 1;

  return (
    <NavigationGuard>
      <TooltipProvider>
        <SidebarProvider
          defaultOpen={cookieStore.get("sidebar_state")?.value !== "false"}
        >
          <AdminSidebar showSites={showSites} />
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
              <SidebarTrigger />
              <CurrentSection sites={sites} showSites={showSites} />
              <div className="ml-auto flex min-w-0 items-center gap-1">
                <ThemeToggle />
                {actor && <UserMenu email={actor.email} />}
              </div>
            </header>
            <main className="flex flex-1 flex-col bg-sidebar">{children}</main>
          </div>
        </SidebarProvider>
      </TooltipProvider>
    </NavigationGuard>
  );
}
