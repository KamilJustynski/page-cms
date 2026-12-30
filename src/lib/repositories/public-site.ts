import { cache } from "react";
import { prisma } from "@/lib/prisma";
import {
  createBlockSchema,
  type CreateBlockInput,
} from "@/lib/validation/block";
import { slugSchema } from "@/lib/validation/page";
import { openingHoursSchema } from "@/lib/validation/site";
import { pageOrder } from "./pages";

export type PublicBlock = CreateBlockInput & { id: string };

// Jedyny odczyt bez `actor`: to, co widzi każdy odwiedzający. Dlatego zwraca
// tylko opublikowane sekcje. Pusta sekcja też się nie pokazuje.
// `cache` sprawia, że layout, strona i jej metadane czytają witrynę raz.
export const getPublicSite = cache(async (slug: string) => {
  // Adres może zawierać dowolne znaki, także takie, których baza nie przyjmie.
  if (!slugSchema.safeParse(slug).success) return null;

  const site = await prisma.site.findUnique({
    where: { slug },
    include: {
      pages: {
        where: { status: "published" },
        orderBy: pageOrder,
        include: { blocks: { orderBy: { position: "asc" } } },
      },
    },
  });
  if (!site) return null;

  const sections = site.pages
    .map(({ id, slug, title, titleLayout, hasSubpage, blocks }) => ({
      id,
      slug,
      title,
      titleLayout,
      hasSubpage,
      blocks: blocks.flatMap(({ id, type, data }): PublicBlock[] => {
        const block = createBlockSchema.safeParse({ type, data });
        // Jeden uszkodzony blok nie może wyłączyć całej strony firmy.
        if (!block.success) {
          console.error(`Block ${id} has invalid data`, block.error);
          return [];
        }
        return [{ ...block.data, id }];
      }),
    }))
    .filter(({ blocks }) => blocks.length > 0);

  const hours = openingHoursSchema.nullable().safeParse(site.openingHours);
  if (!hours.success) {
    console.error(`Site ${site.id} has invalid opening hours`, hours.error);
  }

  return {
    slug: site.slug,
    name: site.name,
    phone: site.phone,
    email: site.email,
    street: site.street,
    postalCode: site.postalCode,
    city: site.city,
    openingHours: hours.data ?? null,
    logo: site.logo,
    color: site.color,
    shape: site.shape,
    sections,
  };
});

export type PublicSite = NonNullable<Awaited<ReturnType<typeof getPublicSite>>>;
export type PublicSection = PublicSite["sections"][number];
