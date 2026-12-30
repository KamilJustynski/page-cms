import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { SiteSection } from "@/components/site/site-section";
import { getPublicSite } from "@/lib/repositories/public-site";

async function findSection(params: PageProps<"/[site]/[page]">["params"]) {
  const { site: siteSlug, page } = await params;
  const site = await getPublicSite(siteSlug);
  const section = site?.sections.find(({ slug }) => slug === page);

  return site && section ? { site, section } : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/[site]/[page]">): Promise<Metadata> {
  const found = await findSection(params);
  if (!found) return {};

  const [lead] = found.section.blocks;
  return {
    title: `${found.section.title} – ${found.site.name}`,
    description: lead?.type === "hero" ? lead.data.text : undefined,
  };
}

export default async function SectionPage({
  params,
}: PageProps<"/[site]/[page]">) {
  const { site, section } = (await findSection(params)) ?? notFound();

  // Po wyłączeniu podstrony jej dawny adres prowadzi do sekcji.
  if (!section.hasSubpage) redirect(`/${site.slug}#${section.slug}`);

  return <SiteSection section={section} lead headingLevel={1} />;
}
