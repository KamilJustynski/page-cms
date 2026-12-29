import type { Metadata } from "next";
import { BlockEditor } from "@/components/admin/blocks/block-editor";
import { GuardedLink } from "@/components/admin/navigation-guard";
import { StatusBadge } from "@/components/admin/page-status";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { listBlocks } from "@/lib/repositories/blocks";
import { createBlockSchema } from "@/lib/validation/block";
import { requireAdminPage } from "../require-admin-page";

export const metadata: Metadata = { title: "Edycja strony – Page CMS" };

export default async function EditPagePage({
  params,
}: PageProps<"/admin/sites/[siteId]/pages/[id]">) {
  const { siteId, id } = await params;
  const { actor, page } = await requireAdminPage(siteId, id);
  const blocks = await listBlocks(actor, id);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 border-b bg-background px-6 py-4">
        <h1 className="min-w-0 text-2xl font-semibold wrap-anywhere">
          {page.title}
        </h1>
        <StatusBadge status={page.status} />
        <GuardedLink
          href={`/admin/sites/${siteId}/pages/${id}/settings`}
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "ml-auto",
          )}
        >
          Dane strony
        </GuardedLink>
      </div>
      <BlockEditor
        key={id}
        pageId={id}
        initialBlocks={blocks.map(({ id, type, data }) => ({
          id,
          ...createBlockSchema.parse({ type, data }),
        }))}
      />
    </>
  );
}
