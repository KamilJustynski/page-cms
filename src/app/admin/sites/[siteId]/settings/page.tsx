import type { Metadata } from "next";
import { LogoField } from "@/components/admin/site-settings/logo-field";
import { SiteSettingsForm } from "@/components/admin/site-settings/site-settings-form";
import { openingHoursSchema } from "@/lib/validation/site";
import { requireAdminSite } from "../../require-admin-site";

export const metadata: Metadata = { title: "Ustawienia – Page CMS" };

export default async function SiteSettingsPage({
  params,
}: PageProps<"/admin/sites/[siteId]/settings">) {
  const { siteId } = await params;
  const { actor, site } = await requireAdminSite(siteId, "/settings");

  return (
    <div className="mx-auto flex w-full max-w-240 flex-col gap-6 px-6 py-7">
      <h1 className="text-2xl font-semibold">Ustawienia</h1>
      <LogoField
        key={`logo-${siteId}`}
        siteId={siteId}
        initialLogo={site.logo}
      />
      <SiteSettingsForm
        key={siteId}
        siteId={siteId}
        canRename={actor.role === "admin"}
        site={{
          name: site.name,
          phone: site.phone,
          email: site.email,
          street: site.street,
          postalCode: site.postalCode,
          city: site.city,
          openingHours: openingHoursSchema.nullable().parse(site.openingHours),
          color: site.color,
          shape: site.shape,
        }}
      />
    </div>
  );
}
