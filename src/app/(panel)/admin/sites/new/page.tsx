import type { Metadata } from "next";
import { SiteForm } from "@/components/admin/site-form";
import { requireAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Nowa witryna – Page CMS" };

export default async function NewSitePage() {
  await requireAdmin("/admin/sites/new");

  return (
    <div className="mx-auto flex w-full max-w-240 flex-col gap-6 px-6 py-7">
      <h1 className="text-2xl font-semibold">Nowa witryna</h1>
      <SiteForm />
    </div>
  );
}
