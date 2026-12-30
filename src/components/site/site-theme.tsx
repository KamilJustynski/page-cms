import type { CSSProperties, ReactNode } from "react";
import type { SiteColor, SiteShape } from "@/generated/prisma/enums";
import { siteColors, siteShapes } from "@/lib/site-theme";

// Kolor i kształt wybrane przez firmę. Resztę wyglądu dobiera `site.css`.
export function SiteTheme({
  color,
  shape,
  children,
}: {
  color: SiteColor;
  shape: SiteShape;
  children: ReactNode;
}) {
  const { accent, onAccent, ink, soft, softLine } = siteColors[color];
  const theme = {
    "--ground": siteShapes[shape].background,
    "--accent": accent,
    "--on-accent": onAccent,
    "--accent-ink": ink,
    "--soft": soft,
    "--soft-line": softLine,
  } as CSSProperties;

  return (
    <div
      data-shape={shape}
      style={theme}
      className="flex min-h-dvh flex-col @container bg-ground font-sans text-[1.0625rem] text-ink"
    >
      {children}
    </div>
  );
}
