import type { Metadata } from "next";
import { BlockEditor } from "@/components/admin/blocks/block-editor";
import { GuardedLink } from "@/components/admin/navigation-guard";
import { PublishButton } from "@/components/admin/publish-button";
import { StatusBadge } from "@/components/admin/page-status";
import { ViewSiteLink } from "@/components/admin/view-site-link";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { listBlocks } from "@/lib/repositories/blocks";
import { searchPages } from "@/lib/repositories/pages";
import { createBlockSchema } from "@/lib/validation/block";
import { requireAdminSite } from "../../../require-admin-site";
import { requireAdminPage } from "../require-admin-page";

export const metadata: Metadata = { title: "Edycja sekcji – Page CMS" };

export default async function EditPagePage({
  params,
}: PageProps<"/admin/sites/[siteId]/pages/[id]">) {
  const { siteId, id } = await params;
  const { actor, page } = await requireAdminPage(siteId, id);
  const { site } = await requireAdminSite(siteId);
  const [blocks, pages] = await Promise.all([
    listBlocks(actor, id),
    searchPages(actor, siteId, { query: "", status: undefined }),
  ]);
  const first = pages.find(
    (other) =>
      other.id === page.id ||
      (other.status === "published" && other._count.blocks > 0),
  );

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 border-b bg-background px-6 py-4">
        <h1 className="min-w-0 text-2xl font-semibold wrap-anywhere">
          {page.title}
        </h1>
        <StatusBadge status={page.status} />
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          <PublishButton
            id={id}
            status={page.status}
            empty={blocks.length === 0}
          />
          <ViewSiteLink slug={site.slug} />
          <GuardedLink
            href={`/admin/sites/${siteId}/pages/${id}/settings`}
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            Dane sekcji
          </GuardedLink>
        </div>
      </div>
      <BlockEditor
        key={id}
        siteId={siteId}
        page={{
          id,
          slug: page.slug,
          title: page.title,
          titleLayout: page.titleLayout,
          hasSubpage: page.hasSubpage,
          lead: first?.id === page.id,
        }}
        initialBlocks={blocks.map(({ id, type, data }) => ({
          id,
          ...createBlockSchema.parse({ type, data }),
        }))}
      />
    </>
  );
}
