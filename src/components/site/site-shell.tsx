import type { ReactNode } from "react";
import type { PublicSite } from "@/lib/repositories/public-site";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { SiteTheme } from "./site-theme";

export function SiteShell({
  site,
  children,
}: {
  site: PublicSite;
  children: ReactNode;
}) {
  return (
    <SiteTheme color={site.color} shape={site.shape}>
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
    </SiteTheme>
  );
}
