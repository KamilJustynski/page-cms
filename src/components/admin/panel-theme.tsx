import type { SiteColor } from "@/generated/prisma/enums";
import { panelThemeCss } from "@/lib/panel-theme";

// Ustawia kolory na `:root`, bo okna i menu renderują się poza panelem.
// Gdy na ekranie są dwa takie elementy, wygrywa późniejszy.
export function PanelTheme({ color }: { color: SiteColor }) {
  return <style>{panelThemeCss(color)}</style>;
}
