import { cache } from "react";
import { notFound } from "next/navigation";
import { requireActor } from "@/lib/auth/session";
import { getPageById } from "@/lib/repositories/pages";
import { pageParamsSchema } from "@/lib/validation/page";

// Sprawdza sesję i dostęp dla ekranów `/admin/sites/[siteId]/pages/[id]/…`.
export const requireAdminPage = cache(
  async (siteId: string, id: string, suffix = "") => {
    const actor = await requireActor(
      `/admin/sites/${siteId}/pages/${id}${suffix}`,
    );

    if (!pageParamsSchema.safeParse({ id }).success) notFound();

    const page = await getPageById(actor, id);
    if (page?.siteId !== siteId.toLowerCase()) notFound();

    return { actor, page };
  },
);
