import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PlusIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { requireActor } from "@/lib/auth/session";
import { listSites } from "@/lib/repositories/sites";

export const metadata: Metadata = { title: "Witryny – Page CMS" };

export default async function SitesPage() {
  const actor = await requireActor("/admin");
  const sites = await listSites(actor);
  const isAdmin = actor.role === "admin";
  const [first] = sites;

  // Klient z jedną witryną nie ma z czego wybierać.
  if (!isAdmin && first && sites.length === 1) {
    redirect(`/admin/sites/${first.id}`);
  }

  return (
    <div className="mx-auto flex w-full max-w-310 flex-col gap-6 px-6 py-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Witryny</h1>
        {isAdmin && (
          <Link
            href="/admin/sites/new"
            className={buttonVariants({ size: "lg" })}
          >
            <PlusIcon aria-hidden="true" />
            Nowa witryna
          </Link>
        )}
      </div>

      {sites.length === 0 ? (
        <p className="rounded-lg border bg-card px-4 py-10 text-center text-sm text-muted-foreground">
          {isAdmin
            ? "Nie ma jeszcze żadnej witryny. Dodaj pierwszą przyciskiem „Nowa witryna”."
            : "Do Twojego konta nie przypisano jeszcze żadnej witryny. Skontaktuj się z administratorem."}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Nazwa
                </th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">
                  Liczba sekcji
                </th>
              </tr>
            </thead>
            <tbody>
              {sites.map((site) => (
                <tr
                  key={site.id}
                  className="relative border-t hover:bg-muted has-focus-visible:bg-muted"
                >
                  <td className="min-w-48 px-4 py-3 font-medium wrap-anywhere">
                    {/* `after` rozciąga link na cały wiersz. */}
                    <Link
                      href={`/admin/sites/${site.id}`}
                      className="after:absolute after:inset-0"
                    >
                      {site.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-right text-muted-foreground tabular-nums">
                    {site._count.pages}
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
