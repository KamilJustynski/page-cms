import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { StatusBadge } from "@/components/admin/page-status";
import { buttonVariants } from "@/components/ui/button";
import { dateFormat } from "@/lib/date";
import { getPagesSummary } from "@/lib/repositories/pages";
import { requireAdminSite } from "../require-admin-site";

export const metadata: Metadata = { title: "Pulpit – Page CMS" };

// Etykieta zależy od liczby: 1 szkic, 2 szkice, 5 szkiców.
const countLabels = {
  published: {
    one: "opublikowana",
    few: "opublikowane",
    many: "opublikowanych",
  },
  draft: { one: "szkic", few: "szkice", many: "szkiców" },
  archived: { one: "w archiwum", few: "w archiwum", many: "w archiwum" },
};
const plural = new Intl.PluralRules("pl-PL");

export default async function DashboardPage({
  params,
}: PageProps<"/admin/sites/[siteId]">) {
  const { siteId } = await params;
  const { actor, site } = await requireAdminSite(siteId);
  const { counts, recent } = await getPagesSummary(actor, siteId);
  const pagesPath = `/admin/sites/${siteId}/pages`;

  return (
    <div className="mx-auto flex w-full max-w-310 flex-col gap-7 px-6 py-7">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="min-w-0 text-2xl font-semibold wrap-anywhere">
          {site.name}
        </h1>
        <div className="ml-auto flex flex-wrap gap-2">
          {actor.role === "admin" && (
            <Link
              href={`/admin/sites/${siteId}/settings`}
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Dane witryny
            </Link>
          )}
          <Link
            href={`${pagesPath}/new`}
            className={buttonVariants({ size: "lg" })}
          >
            <PlusIcon aria-hidden="true" />
            Nowa strona
          </Link>
        </div>
      </div>

      {recent.length === 0 ? (
        <p className="rounded-lg border bg-card px-4 py-10 text-center text-sm text-muted-foreground">
          Ta witryna nie ma jeszcze żadnej strony. Dodaj pierwszą przyciskiem
          „Nowa strona”.
        </p>
      ) : (
        <>
          <section aria-labelledby="pages" className="flex flex-col gap-2.5">
            <h2 id="pages" className="font-semibold">
              Strony
            </h2>
            <ul className="flex flex-wrap gap-x-9 gap-y-2">
              {(["published", "draft", "archived"] as const).map((status) => {
                const rule = plural.select(counts[status]);
                const labels = countLabels[status];

                return (
                  <li key={status}>
                    <Link
                      href={`${pagesPath}?status=${status}`}
                      className="group flex items-baseline gap-2"
                    >
                      <span className="text-xl font-semibold tabular-nums">
                        {counts[status]}
                      </span>
                      <span className="text-sm text-muted-foreground underline-offset-4 group-hover:underline">
                        {rule === "one" || rule === "few"
                          ? labels[rule]
                          : labels.many}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="recent" className="flex flex-col gap-2.5">
            <h2 id="recent" className="font-semibold">
              Ostatnio edytowane
            </h2>
            <ul className="overflow-hidden rounded-lg border bg-card text-sm">
              {recent.map((page) => (
                <li key={page.id} className="border-t first:border-t-0">
                  <Link
                    href={`${pagesPath}/${page.id}`}
                    className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 -outline-offset-2 hover:bg-muted focus-visible:bg-muted"
                  >
                    <span className="min-w-0 flex-[1_1_16rem] wrap-anywhere">
                      <span className="font-medium">{page.title}</span>{" "}
                      <span className="ml-2 text-muted-foreground">
                        /{page.slug}
                      </span>
                    </span>
                    <span className="w-30">
                      <StatusBadge status={page.status} />
                    </span>
                    <time
                      dateTime={page.updatedAt.toISOString()}
                      className="w-40 text-muted-foreground"
                    >
                      {dateFormat.format(page.updatedAt)}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
