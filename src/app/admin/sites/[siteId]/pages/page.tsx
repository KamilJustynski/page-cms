import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { PageFilters } from "@/components/admin/page-filters";
import { StatusBadge } from "@/components/admin/page-status";
import { buttonVariants } from "@/components/ui/button";
import { searchPages } from "@/lib/repositories/pages";
import { pageFiltersSchema } from "@/lib/validation/page";
import { requireAdminSite } from "../../require-admin-site";

export const metadata: Metadata = { title: "Strony – Page CMS" };

const dateFormat = new Intl.DateTimeFormat("pl-PL", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Warsaw",
});

export default async function PagesPage({
  params,
  searchParams,
}: PageProps<"/admin/sites/[siteId]/pages">) {
  const { siteId } = await params;
  const { actor } = await requireAdminSite(siteId, "/pages");

  const { q, status } = await searchParams;
  const filters = pageFiltersSchema.parse({ query: q, status });
  const pages = await searchPages(actor, siteId, filters);
  const filtered = Boolean(filters.query || filters.status);

  return (
    <div className="mx-auto flex w-full max-w-310 flex-col gap-6 px-6 py-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Strony</h1>
        <Link
          href={`/admin/sites/${siteId}/pages/new`}
          className={buttonVariants({ size: "lg" })}
        >
          <PlusIcon aria-hidden="true" />
          Nowa strona
        </Link>
      </div>

      <PageFilters siteId={siteId} {...filters} />

      {pages.length === 0 ? (
        <p className="rounded-lg border bg-card px-4 py-10 text-center text-sm text-muted-foreground">
          {filtered
            ? "Żadna strona nie pasuje do tych filtrów."
            : "Nie ma jeszcze żadnej strony. Dodaj pierwszą przyciskiem „Nowa strona”."}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Tytuł
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Adres
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Status
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Zmieniono
                </th>
              </tr>
            </thead>
            <tbody>
              {pages.map((page) => (
                <tr
                  key={page.id}
                  className="relative border-t hover:bg-muted has-focus-visible:bg-muted"
                >
                  <td className="min-w-48 px-4 py-3 font-medium wrap-anywhere">
                    {/* `after` rozciąga link na cały wiersz. */}
                    <Link
                      href={`/admin/sites/${siteId}/pages/${page.id}`}
                      className="after:absolute after:inset-0"
                    >
                      {page.title}
                    </Link>
                  </td>
                  <td className="min-w-40 px-4 py-3 wrap-anywhere text-muted-foreground">
                    /{page.slug}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={page.status} />
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                    <time dateTime={page.updatedAt.toISOString()}>
                      {dateFormat.format(page.updatedAt)}
                    </time>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
