import { cache } from "react";
import { notFound } from "next/navigation";
import { requireActor } from "@/lib/auth/session";
import { getSiteById } from "@/lib/repositories/sites";
import { siteParamsSchema } from "@/lib/validation/site";

// Sprawdza sesję i dostęp dla ekranów `/admin/sites/[siteId]/…`.
export const requireAdminSite = cache(async (siteId: string, suffix = "") => {
  const actor = await requireActor(`/admin/sites/${siteId}${suffix}`);

  if (!siteParamsSchema.safeParse({ siteId }).success) notFound();

  const site = (await getSiteById(actor, siteId)) ?? notFound();
  return { actor, site };
});
