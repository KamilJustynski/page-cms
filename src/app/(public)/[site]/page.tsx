import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteSection } from "@/components/site/site-section";
import {
  getPublicSite,
  type PublicSection,
} from "@/lib/repositories/public-site";

export async function generateMetadata({
  params,
}: PageProps<"/[site]">): Promise<Metadata> {
  const site = await getPublicSite((await params).site);
  if (!site) return {};

  const lead = site.sections[0]?.blocks[0];
  return {
    title: site.name,
    description: lead?.type === "hero" ? lead.data.text : undefined,
  };
}

const startsWithHero = (section?: PublicSection) =>
  section?.blocks[0]?.type === "hero";

export default async function HomePage({ params }: PageProps<"/[site]">) {
  const site = (await getPublicSite((await params).site)) ?? notFound();
  const { sections, slug, name } = site;

  if (sections.length === 0) {
    return (
      <div className="wrap flex flex-col gap-4 py-24">
        <h1 className="heading-1">{name}</h1>
        <p className="text-lg text-muted">Strona jest w przygotowaniu.</p>
      </div>
    );
  }

  return (
    <>
      {/* Główny nagłówek daje zwykle pierwsze zdjęcie z tekstem. */}
      {!startsWithHero(sections[0]) && <h1 className="sr-only">{name}</h1>}
      {sections.map((section, index) => (
        <SiteSection
          key={section.id}
          section={section}
          lead={index === 0}
          headingLevel={index === 0 && startsWithHero(section) ? 1 : 2}
          moreHref={
            section.hasSubpage && section.blocks.length > 1
              ? `/${slug}/${section.slug}`
              : undefined
          }
          firstBlockOnly={section.hasSubpage}
        />
      ))}
    </>
  );
}
