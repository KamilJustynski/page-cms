import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeletePageButton } from "@/components/admin/delete-page-button";
import { PageForm } from "@/components/admin/page-form";
import { StatusBadge } from "@/components/admin/page-status";
import { requireSession } from "@/lib/auth/session";
import { getPageById } from "@/lib/repositories/pages";
import { pageParamsSchema } from "@/lib/validation/page";

export const metadata: Metadata = { title: "Edycja strony – Page CMS" };

export default async function EditPagePage({
  params,
}: PageProps<"/admin/pages/[id]">) {
  const { id } = await params;
  await requireSession(`/admin/pages/${id}`);

  if (!pageParamsSchema.safeParse({ id }).success) notFound();

  const page = await getPageById(id);
  if (!page) notFound();

  const { title, slug, status } = page;

  return (
    <div className="mx-auto flex w-full max-w-240 flex-col gap-6 px-6 py-7">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="min-w-0 text-2xl font-semibold wrap-anywhere">
          {title}
        </h1>
        <StatusBadge status={status} />
        <div className="ml-auto">
          <DeletePageButton id={id} title={title} />
        </div>
      </div>
      <PageForm key={id} page={{ id, title, slug, status }} />
    </div>
  );
}
