"use client";

import { usePathname } from "next/navigation";
import { isActive, navigation } from "./navigation";

export function CurrentSection() {
  const pathname = usePathname();
  const section = navigation.find(({ href }) => isActive(href, pathname));

  return <span className="text-sm font-medium">{section?.label}</span>;
}
