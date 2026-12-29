import { FileTextIcon, HouseIcon, type LucideIcon } from "lucide-react";

type NavigationItem = { href: string; label: string; icon: LucideIcon };

export const navigation: NavigationItem[] = [
  { href: "/admin", label: "Pulpit", icon: HouseIcon },
  { href: "/admin/pages", label: "Strony", icon: FileTextIcon },
];

// `/admin` jest początkiem każdego adresu panelu, więc musi pasować dokładnie.
export function isActive(href: string, pathname: string): boolean {
  if (href === "/admin") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}
