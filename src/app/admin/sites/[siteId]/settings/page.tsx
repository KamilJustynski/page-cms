import type { Metadata } from "next";
import { SiteForm } from "@/components/admin/site-form";
import { requireAdmin } from "@/lib/auth/session";
import { requireAdminSite } from "../../require-admin-site";

export const metadata: Metadata = { title: "Dane witryny – Page CMS" };

export default async function SiteSettingsPage({
  params,
}: PageProps<"/admin/sites/[siteId]/settings">) {
  const { siteId } = await params;
  await requireAdmin(`/admin/sites/${siteId}/settings`);
  const { site } = await requireAdminSite(siteId, "/settings");

  return (
    <div className="mx-auto flex w-full max-w-240 flex-col gap-6 px-6 py-7">
      <h1 className="text-2xl font-semibold">Dane witryny</h1>
      <SiteForm key={site.id} site={{ id: site.id, name: site.name }} />
    </div>
  );
}
