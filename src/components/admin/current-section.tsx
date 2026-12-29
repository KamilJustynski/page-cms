"use client";

import { useParams, usePathname } from "next/navigation";
import {
  activeItem,
  siteNavigation,
  sitesItem,
  type NavigationSite,
} from "./navigation";
import { GuardedLink } from "./navigation-guard";

export function CurrentSection({
  sites,
  showSites,
}: {
  sites: NavigationSite[];
  showSites: boolean;
}) {
  const pathname = usePathname();
  const { siteId } = useParams<{ siteId?: string }>();
  const site = sites.find(({ id }) => id === siteId);
  const section = site && activeItem(siteNavigation(site.id), pathname);

  const items = [
    ...(showSites ? [sitesItem] : []),
    ...(site ? [{ href: `/admin/sites/${site.id}`, label: site.name }] : []),
    // Pulpit jest początkiem witryny, więc wystarczy jej nazwa.
    ...(section && section.href !== `/admin/sites/${site.id}` ? [section] : []),
  ];

  if (items.length === 0) return null;

  return (
    <nav aria-label="Ścieżka" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-2 text-[0.9375rem]/5 font-medium">
        {items.map(({ href, label }, index) => (
          <li key={href} className="flex min-w-0 items-center gap-2">
            {index > 0 && (
              <span aria-hidden="true" className="text-muted-foreground">
                /
              </span>
            )}
            {href === pathname ? (
              <span aria-current="page" className="truncate">
                {label}
              </span>
            ) : (
              <GuardedLink
                href={href}
                className="truncate underline-offset-4 hover:underline"
              >
                {label}
              </GuardedLink>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
