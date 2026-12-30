import type { Metadata } from "next";
import Link from "next/link";
import { DeletePageButton } from "@/components/admin/delete-page-button";
import { PageForm } from "@/components/admin/page-form";
import { StatusBadge } from "@/components/admin/page-status";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { requireAdminPage } from "../../require-admin-page";

export const metadata: Metadata = { title: "Dane sekcji – Page CMS" };

export default async function PageSettingsPage({
  params,
}: PageProps<"/admin/sites/[siteId]/pages/[id]/settings">) {
  const { siteId, id } = await params;
  const { page } = await requireAdminPage(siteId, id, "/settings");
  const { title, slug, status, hasSubpage } = page;

  return (
    <div className="mx-auto flex w-full max-w-240 flex-col gap-6 px-6 py-7">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="min-w-0 text-2xl font-semibold wrap-anywhere">
          {title}
        </h1>
        <StatusBadge status={status} />
        <div className="ml-auto flex flex-wrap gap-2">
          <DeletePageButton siteId={siteId} id={id} title={title} />
          <Link
            href={`/admin/sites/${siteId}/pages/${id}`}
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            Wróć do bloków
          </Link>
        </div>
      </div>
      <PageForm
        key={id}
        siteId={siteId}
        page={{ id, title, slug, status, hasSubpage }}
      />
    </div>
  );
}
