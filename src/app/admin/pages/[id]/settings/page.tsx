import type { Metadata } from "next";
import Link from "next/link";
import { DeletePageButton } from "@/components/admin/delete-page-button";
import { PageForm } from "@/components/admin/page-form";
import { StatusBadge } from "@/components/admin/page-status";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { requireAdminPage } from "../../require-admin-page";

export const metadata: Metadata = { title: "Dane strony – Page CMS" };

export default async function PageSettingsPage({
  params,
}: PageProps<"/admin/pages/[id]/settings">) {
  const { id } = await params;
  const { title, slug, status } = await requireAdminPage(id, "/settings");

  return (
    <div className="mx-auto flex w-full max-w-240 flex-col gap-6 px-6 py-7">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="min-w-0 text-2xl font-semibold wrap-anywhere">
          {title}
        </h1>
        <StatusBadge status={status} />
        <div className="ml-auto flex flex-wrap gap-2">
          <DeletePageButton id={id} title={title} />
          <Link
            href={`/admin/pages/${id}`}
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            Wróć do sekcji
          </Link>
        </div>
      </div>
      <PageForm key={id} page={{ id, title, slug, status }} />
    </div>
  );
}
