import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { NavigationGuard } from "@/components/admin/navigation-guard";
import { CurrentSection } from "@/components/admin/current-section";
import { UserMenu } from "@/components/admin/user-menu";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Panel – Page CMS",
  robots: { index: false },
};

// Layout tylko wyświetla dane konta. Dostępu pilnuje `requireSession`
// na każdej stronie panelu.
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const [session, cookieStore] = await Promise.all([getSession(), cookies()]);
  const email = session?.user?.email;

  return (
    <NavigationGuard>
      <TooltipProvider>
        <SidebarProvider
          defaultOpen={cookieStore.get("sidebar_state")?.value !== "false"}
        >
          <AdminSidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
              <SidebarTrigger />
              <CurrentSection />
              <div className="ml-auto flex min-w-0">
                {email && <UserMenu email={email} />}
              </div>
            </header>
            <main className="flex flex-1 flex-col bg-sidebar">{children}</main>
          </div>
        </SidebarProvider>
      </TooltipProvider>
    </NavigationGuard>
  );
}
