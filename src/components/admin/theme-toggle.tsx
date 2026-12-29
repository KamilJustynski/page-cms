"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toggleTheme } from "@/lib/theme";

// Serwer nie zna motywu, więc właściwą ikonę i nazwę wybiera CSS.
export function ThemeToggle() {
  return (
    <Button
      variant="ghost"
      size="icon-lg"
      onClick={toggleTheme}
      className="cursor-pointer"
    >
      <MoonIcon aria-hidden="true" className="size-5 dark:hidden" />
      <SunIcon aria-hidden="true" className="hidden size-5 dark:block" />
      <span className="sr-only dark:hidden">Włącz ciemny motyw</span>
      <span className="sr-only hidden dark:inline">Włącz jasny motyw</span>
    </Button>
  );
}
