import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site/site-shell";
import { getPublicSite } from "@/lib/repositories/public-site";

export default async function SiteLayout({
  children,
  params,
}: LayoutProps<"/[site]">) {
  const site = (await getPublicSite((await params).site)) ?? notFound();

  return <SiteShell site={site}>{children}</SiteShell>;
}
