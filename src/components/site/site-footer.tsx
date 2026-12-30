import { groupOpeningHours } from "@/lib/opening-hours";
import type { PublicSite } from "@/lib/repositories/public-site";

export function SiteFooter({ site }: { site: PublicSite }) {
  const { name, phone, email, street, openingHours } = site;
  const city = [site.postalCode, site.city].filter(Boolean).join(" ");
  const address = [street, city].filter(Boolean).join(", ");
  const hasContact = phone || email || address || openingHours;

  return (
    <footer>
      {hasContact && (
        <section aria-labelledby="_kontakt" className="bg-soft">
          <div className="wrap flex flex-wrap gap-x-24 gap-y-12 py-[clamp(4rem,8vw,7rem)]">
            <div className="flex min-w-0 flex-[1_1_20rem] flex-col items-start gap-6">
              <h2 id="_kontakt" className="heading-2">
                Kontakt
              </h2>
              {phone && (
                <a
                  href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                  className="heading-2 text-accent-ink lining-nums"
                >
                  {phone}
                </a>
              )}
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="flex min-h-11 items-center font-semibold underline underline-offset-4 wrap-anywhere"
                >
                  {email}
                </a>
              )}
            </div>
            {(address || openingHours) && (
              <div className="flex min-w-0 flex-[1_1_20rem] flex-col gap-5">
                {address && (
                  <address className="text-xl/7.5 wrap-break-word not-italic">
                    {address}
                  </address>
                )}
                {openingHours && (
                  <dl
                    aria-label="Godziny otwarcia"
                    className="border-t border-soft-line"
                  >
                    {groupOpeningHours(openingHours).map(({ days, hours }) => (
                      <div
                        key={days}
                        className="flex justify-between gap-6 border-b border-soft-line py-3"
                      >
                        <dt>{days}</dt>
                        <dd className="font-semibold whitespace-nowrap">
                          {hours}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            )}
          </div>
        </section>
      )}
      <p className="wrap py-7 text-muted">{name}</p>
    </footer>
  );
}
