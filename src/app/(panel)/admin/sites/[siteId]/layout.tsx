import { PanelTheme } from "@/components/admin/panel-theme";
import { getActor } from "@/lib/auth/session";
import { getSiteById } from "@/lib/repositories/sites";
import { siteParamsSchema } from "@/lib/validation/site";

// Panel przyjmuje kolor otwartej witryny. Dostępu pilnują same strony,
// więc bez niego zostają tu po prostu kolory domyślne.
export default async function SiteLayout({
  children,
  params,
}: LayoutProps<"/admin/sites/[siteId]">) {
  const { siteId } = await params;
  const actor = await getActor();
  const site =
    actor && siteParamsSchema.safeParse({ siteId }).success
      ? await getSiteById(actor, siteId)
      : null;

  return (
    <>
      {site && <PanelTheme color={site.color} />}
      {children}
    </>
  );
}
