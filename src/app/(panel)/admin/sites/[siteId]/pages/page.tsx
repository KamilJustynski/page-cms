import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { PageFilters } from "@/components/admin/page-filters";
import { PagesTable } from "@/components/admin/pages-table";
import { ViewSiteLink } from "@/components/admin/view-site-link";
import { buttonVariants } from "@/components/ui/button";
import { dateFormat } from "@/lib/date";
import { searchPages } from "@/lib/repositories/pages";
import { pageFiltersSchema } from "@/lib/validation/page";
import { requireAdminSite } from "../../require-admin-site";

export const metadata: Metadata = { title: "Sekcje portalu – Page CMS" };

export default async function PagesPage({
  params,
  searchParams,
}: PageProps<"/admin/sites/[siteId]/pages">) {
  const { siteId } = await params;
  const { actor, site } = await requireAdminSite(siteId, "/pages");

  const { q, status } = await searchParams;
  const filters = pageFiltersSchema.parse({ query: q, status });
  const pages = await searchPages(actor, siteId, filters);
  const filtered = Boolean(filters.query || filters.status);

  return (
    <div className="mx-auto flex w-full max-w-310 flex-col gap-6 px-6 py-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Sekcje portalu</h1>
        <div className="flex flex-wrap gap-2">
          <ViewSiteLink slug={site.slug} />
          <Link
            href={`/admin/sites/${siteId}/pages/new`}
            className={buttonVariants({ size: "lg" })}
          >
            <PlusIcon aria-hidden="true" />
            Nowa sekcja
          </Link>
        </div>
      </div>

      <PageFilters siteId={siteId} {...filters} />

      {pages.length === 0 ? (
        <p className="rounded-lg border bg-card px-4 py-10 text-center text-sm text-muted-foreground">
          {filtered
            ? "Żadna sekcja nie pasuje do tych filtrów."
            : "Nie ma jeszcze żadnej sekcji. Dodaj pierwszą przyciskiem „Nowa sekcja”."}
        </p>
      ) : (
        <PagesTable
          siteId={siteId}
          sortable={!filtered}
          pages={pages.map((page) => ({
            id: page.id,
            title: page.title,
            slug: page.slug,
            status: page.status,
            hasSubpage: page.hasSubpage,
            empty: page._count.blocks === 0,
            updatedAt: page.updatedAt.toISOString(),
            updatedLabel: dateFormat.format(page.updatedAt),
          }))}
        />
      )}
    </div>
  );
}
