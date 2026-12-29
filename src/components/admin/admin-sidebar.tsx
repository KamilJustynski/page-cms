"use client";

import { useParams, usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { activeItem, siteNavigation, sitesItem } from "./navigation";
import { GuardedLink } from "./navigation-guard";

export function AdminSidebar({ showSites }: { showSites: boolean }) {
  const pathname = usePathname();
  const { siteId } = useParams<{ siteId?: string }>();
  const siteItems = siteId ? siteNavigation(siteId) : [];
  const items = [...(showSites ? [sitesItem] : []), ...siteItems];
  const current = activeItem(items, pathname);
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 justify-center">
        <div className="flex items-center gap-2 overflow-hidden px-1 font-semibold whitespace-nowrap">
          <span
            aria-hidden="true"
            className="grid size-6 shrink-0 place-items-center rounded-sm bg-primary text-xs text-primary-foreground"
          >
            P
          </span>
          <span className="group-data-[collapsible=icon]:hidden">Page CMS</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <nav aria-label="Główna nawigacja">
            <SidebarMenu>
              {items.map(({ href, label, icon: Icon }) => {
                const active = href === current?.href;

                return (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton
                      isActive={active}
                      tooltip={label}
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
    </Sidebar>
  );
}
