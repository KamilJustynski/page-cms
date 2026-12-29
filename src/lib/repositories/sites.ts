import type { Site } from "@/generated/prisma/client";
import { accessibleSites, type Actor } from "@/lib/auth/access";
import { ForbiddenError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import type { SiteInput } from "@/lib/validation/site";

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
  input: SiteInput,
): Promise<Site> {
  assertAdmin(actor);

  return prisma.site.create({ data: input });
}

export async function updateSite(
  actor: Actor,
  id: string,
  input: SiteInput,
): Promise<Site | null> {
  assertAdmin(actor);

  const [site] = await prisma.site.updateManyAndReturn({
    where: { id },
    data: input,
  });
  return site ?? null;
}
