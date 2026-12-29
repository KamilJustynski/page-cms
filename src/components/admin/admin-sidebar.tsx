"use client";

import { useParams, usePathname } from "next/navigation";
import { cn } from "cn";
import { LogOutIcon } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  activeItem,
  siteNavigation,
  sitesItem,
  type NavigationSite,
} from "./navigation";
import { GuardedLink } from "./navigation-guard";
import { SidebarBrand } from "./sidebar-brand";
import { useLogout } from "./use-logout";

// Po zwinięciu paska ikona 20 px musi się zmieścić w przycisku 32 px.
const itemClass =
  "h-11 gap-3 px-3 text-[0.9375rem]/5 group-data-[collapsible=icon]:p-1.5! [&_svg]:size-5";

export function AdminSidebar({
  sites,
  showSites,
}: {
  sites: NavigationSite[];
  showSites: boolean;
}) {
  const pathname = usePathname();
  const { siteId } = useParams<{ siteId?: string }>();
  const siteItems = siteId ? siteNavigation(siteId) : [];
  const items = [...(showSites ? [sitesItem] : []), ...siteItems];
  const current = activeItem(items, pathname);
  const { setOpenMobile } = useSidebar();
  const { logout, pending } = useLogout();

  return (
    <Sidebar collapsible="icon">
      <SidebarBrand site={sites.find(({ id }) => id === siteId)} />
      <SidebarContent>
        <SidebarGroup className="px-3 py-4 group-data-[collapsible=icon]:px-2">
          <nav aria-label="Główna nawigacja">
            <SidebarMenu className="gap-2">
              {items.map(({ href, label, icon: Icon }) => {
                const active = href === current?.href;

                return (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton
                      isActive={active}
                      tooltip={label}
                      className={itemClass}
                      render={
                        <GuardedLink
                          href={href}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setOpenMobile(false)}
                        />
                      }
                    >
                      <Icon />
                      <span>{label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </nav>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t px-3 py-4 group-data-[collapsible=icon]:px-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              type="button"
              tooltip="Wyloguj się"
              // `disabled` wyłączyłoby tu tylko dymek, a nie przycisk.
              aria-disabled={pending}
              onClick={() => {
                setOpenMobile(false);
                logout();
              }}
              className={cn(itemClass, "cursor-pointer")}
            >
              <LogOutIcon />
              <span>Wyloguj się</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
