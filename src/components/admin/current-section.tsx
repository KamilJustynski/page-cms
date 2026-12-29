"use client";

import { usePathname } from "next/navigation";
import { isActive, navigation } from "./navigation";
import { GuardedLink } from "./navigation-guard";

export function CurrentSection() {
  const pathname = usePathname();
  const section = navigation.find(({ href }) => isActive(href, pathname));

  if (!section) return null;

  if (section.href === pathname) {
    return <span className="text-sm font-medium">{section.label}</span>;
  }

  return (
    <GuardedLink
      href={section.href}
      className="text-sm font-medium underline-offset-4 hover:underline"
    >
      {section.label}
    </GuardedLink>
  );
}
