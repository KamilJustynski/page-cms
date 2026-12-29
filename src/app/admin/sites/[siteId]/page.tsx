import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { requireAdminSite } from "../require-admin-site";

export const metadata: Metadata = { title: "Pulpit – Page CMS" };

export default async function DashboardPage({
  params,
}: PageProps<"/admin/sites/[siteId]">) {
  const { siteId } = await params;
  const { actor, site } = await requireAdminSite(siteId);

  return (
    <div className="mx-auto flex w-full max-w-310 flex-col gap-2 px-6 py-7">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="min-w-0 text-2xl font-semibold wrap-anywhere">
          {site.name}
        </h1>
        {actor.role === "admin" && (
          <Link
            href={`/admin/sites/${siteId}/settings`}
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className: "ml-auto",
            })}
          >
            Dane witryny
          </Link>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        Wkrótce pojawi się tu podsumowanie stron.
      </p>
    </div>
  );
}
