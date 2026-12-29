import {
  FileTextIcon,
  HouseIcon,
  LayoutGridIcon,
  SettingsIcon,
  type LucideIcon,
} from "lucide-react";

export type NavigationSite = {
  id: string;
  name: string;
  logo: string | null;
};
type NavigationItem = { href: string; label: string; icon: LucideIcon };

export const sitesItem: NavigationItem = {
  href: "/admin",
  label: "Witryny",
  icon: LayoutGridIcon,
};

export function siteNavigation(siteId: string): NavigationItem[] {
  const base = `/admin/sites/${siteId}`;

  return [
    { href: base, label: "Pulpit", icon: HouseIcon },
    { href: `${base}/pages`, label: "Sekcje portalu", icon: FileTextIcon },
    {
      href: `${base}/settings`,
      label: "Ustawienia portalu",
      icon: SettingsIcon,
    },
  ];
}

// Zwraca najdłuższy pasujący adres, bo adres pulpitu witryny jest początkiem
// adresów wszystkich jej ekranów.
export function activeItem(
  items: NavigationItem[],
  pathname: string,
): NavigationItem | undefined {
  return items
    .filter(({ href }) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];
}
