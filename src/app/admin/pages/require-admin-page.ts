import { cache } from "react";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth/session";
import { getPageById } from "@/lib/repositories/pages";
import { pageParamsSchema } from "@/lib/validation/page";

// Sprawdza sesję i zwraca stronę dla ekranów `/admin/pages/[id]/…`.
export const requireAdminPage = cache(async (id: string, suffix = "") => {
  await requireSession(`/admin/pages/${id}${suffix}`);

  if (!pageParamsSchema.safeParse({ id }).success) notFound();

  return (await getPageById(id)) ?? notFound();
});
