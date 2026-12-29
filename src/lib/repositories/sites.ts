import { Prisma, type Site } from "@/generated/prisma/client";
import { accessibleSites, type Actor } from "@/lib/auth/access";
import { ForbiddenError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { deleteFile } from "@/lib/storage";
import type { CreateSiteInput, UpdateSiteInput } from "@/lib/validation/site";

export async function listSites(actor: Actor) {
  return prisma.site.findMany({
    where: accessibleSites(actor),
    orderBy: { name: "asc" },
    include: { _count: { select: { pages: true } } },
  });
}

export async function getSiteById(
  actor: Actor,
  id: string,
): Promise<Site | null> {
  return prisma.site.findFirst({ where: { id, AND: accessibleSites(actor) } });
}

function assertAdmin(actor: Actor) {
  if (actor.role !== "admin") throw new ForbiddenError();
}

export async function createSite(
  actor: Actor,
  input: CreateSiteInput,
): Promise<Site> {
  assertAdmin(actor);

  return prisma.site.create({ data: input });
}

// Klient zmienia ustawienia swojej witryny, ale jej nazwę tylko administrator.
export async function updateSite(
  actor: Actor,
  id: string,
  input: UpdateSiteInput,
): Promise<Site | null> {
  if (input.name !== undefined) assertAdmin(actor);

  const { openingHours, ...data } = input;
  const [site] = await prisma.site.updateManyAndReturn({
    where: { id, AND: accessibleSites(actor) },
    data: {
      ...data,
      ...(openingHours !== undefined && {
        openingHours: openingHours ?? Prisma.DbNull,
      }),
    },
  });
  return site ?? null;
}

// Zapisuje nazwę pliku z logo (`null` je usuwa) i kasuje poprzedni plik.
export async function setSiteLogo(
  actor: Actor,
  id: string,
  logo: string | null,
): Promise<Site | null> {
  const result = await prisma.$transaction(async (tx) => {
    // Blokada wiersza: dwa równoległe zapisy nie zgubią żadnego starego pliku.
    await tx.$queryRaw`SELECT id FROM sites WHERE id = ${id}::uuid FOR UPDATE`;
    const previous = await tx.site.findFirst({
      where: { id, AND: accessibleSites(actor) },
      select: { logo: true },
    });
    if (!previous) return null;

    const site = await tx.site.update({ where: { id }, data: { logo } });
    return { site, previousLogo: previous.logo };
  });
  if (!result) return null;

  if (result.previousLogo) {
    // Nowe logo jest już zapisane, więc nieudane sprzątanie nie jest błędem.
    await deleteFile(result.previousLogo).catch(console.error);
  }
  return result.site;
}
