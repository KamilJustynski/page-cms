import type { Metadata } from "next";
import { requireAdminPage } from "@/app/(panel)/admin/sites/[siteId]/pages/require-admin-page";
import { requireAdminSite } from "@/app/(panel)/admin/sites/require-admin-site";
import { LivePreview } from "@/components/site/live-preview";
import { SiteTheme } from "@/components/site/site-theme";

export const metadata: Metadata = {
  title: "Podgląd sekcji",
  robots: { index: false },
};

// Ramka w edytorze bloków. Leży w publicznej części, żeby miała jej style
// i czcionki, a treść dostaje na bieżąco z edytora.
export default async function PreviewPage({
  params,
}: PageProps<"/admin/sites/[siteId]/pages/[id]/preview">) {
  const { siteId, id } = await params;
  await requireAdminPage(siteId, id, "/preview");
  const { site } = await requireAdminSite(siteId);

  return (
    <SiteTheme color={site.color} shape={site.shape}>
      <LivePreview />
    </SiteTheme>
  );
}
