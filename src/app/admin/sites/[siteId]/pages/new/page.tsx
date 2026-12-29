import type { Metadata } from "next";
import { PageForm } from "@/components/admin/page-form";
import { requireAdminSite } from "../../../require-admin-site";

export const metadata: Metadata = { title: "Nowa strona – Page CMS" };

export default async function NewPagePage({
  params,
}: PageProps<"/admin/sites/[siteId]/pages/new">) {
  const { siteId } = await params;
  await requireAdminSite(siteId, "/pages/new");

  return (
    <div className="mx-auto flex w-full max-w-240 flex-col gap-6 px-6 py-7">
      <h1 className="text-2xl font-semibold">Nowa strona</h1>
      <PageForm siteId={siteId} />
    </div>
  );
}
