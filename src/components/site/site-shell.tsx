import type { CSSProperties, ReactNode } from "react";
import type { PublicSite } from "@/lib/repositories/public-site";
import { siteColors, siteShapes } from "@/lib/site-theme";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function SiteShell({
  site,
  children,
}: {
  site: PublicSite;
  children: ReactNode;
}) {
  const color = siteColors[site.color];
  const theme = {
    "--ground": siteShapes[site.shape].background,
    "--accent": color.accent,
    "--on-accent": color.onAccent,
    "--accent-ink": color.ink,
    "--soft": color.soft,
    "--soft-line": color.softLine,
  } as CSSProperties;

  return (
    <div
      data-shape={site.shape}
      style={theme}
      className="flex min-h-dvh flex-col bg-ground font-sans text-[1.0625rem] text-ink"
    >
      <a
        href="#_tresc"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10 focus:rounded-button focus:bg-ink focus:px-5 focus:py-3 focus:text-white"
      >
        Przejdź do treści
      </a>
      <SiteHeader
        homeHref={`/${site.slug}`}
        name={site.name}
        logo={site.logo}
        links={site.sections.map(({ slug, title }) => ({
          href: `/${site.slug}#${slug}`,
          label: title,
        }))}
      />
      <main
        // Podkreślnika nie ma w adresach sekcji, więc `id` się nie powtórzy.
        id="_tresc"
        tabIndex={-1}
        className="flex flex-1 flex-col gap-[clamp(5.5rem,11vw,10rem)] pb-[clamp(5.5rem,11vw,10rem)] outline-none"
      >
        {children}
      </main>
      <SiteFooter site={site} />
    </div>
  );
}
