import type { Page } from "@/generated/prisma/client";
import { accessibleSites, type Actor } from "@/lib/auth/access";
import {
  PageOrderMismatchError,
  SlugConflictError,
  SlugLockedError,
} from "@/lib/errors";
import type {
  CreatePageInput,
  PageFilters,
  Status,
  UpdatePageInput,
} from "@/lib/validation/page";
import { prisma } from "@/lib/prisma";
import { getSiteById } from "@/lib/repositories/sites";
import { Prisma } from "@/generated/prisma/client";

// Dwie sekcje dodane w tej samej chwili mogą mieć tę samą pozycję.
export const pageOrder = [
  { position: "asc" },
  { createdAt: "asc" },
] satisfies Prisma.PageOrderByWithRelationInput[];

// `null` oznacza, że witryna nie istnieje albo ta osoba nie ma do niej dostępu.
export async function listPages(
  actor: Actor,
  siteId: string,
): Promise<Page[] | null> {
  if (!(await getSiteById(actor, siteId))) return null;

  return prisma.page.findMany({
    where: { siteId },
    orderBy: pageOrder,
  });
}

// Lista dla panelu, w kolejności z publicznej strony.
export async function searchPages(
  actor: Actor,
  siteId: string,
  { query, status }: PageFilters,
) {
  // Prisma nie zabezpiecza znaków specjalnych LIKE, więc bez tego
  // wpisanie "_" albo "%" pasowałoby do każdej strony.
  const text = query.replace(/[\\%_]/g, "\\$&");

  return prisma.page.findMany({
    where: {
      siteId,
      site: accessibleSites(actor),
      status,
      ...(text && {
        OR: [
          { title: { contains: text, mode: "insensitive" } },
          { slug: { contains: text, mode: "insensitive" } },
        ],
      }),
    },
    orderBy: pageOrder,
    include: { _count: { select: { blocks: true } } },
  });
}

// Dane na pulpit witryny: liczba stron w każdym statusie i ostatnio zmienione.
export async function getPagesSummary(actor: Actor, siteId: string) {
  const where = { siteId, site: accessibleSites(actor) };
  const [groups, recent] = await Promise.all([
    prisma.page.groupBy({ by: ["status"], where, _count: true }),
    prisma.page.findMany({ where, orderBy: { updatedAt: "desc" }, take: 5 }),
  ]);
  const count = (status: Status) =>
    groups.find((group) => group.status === status)?._count ?? 0;

  return {
    counts: {
      published: count("published"),
      draft: count("draft"),
      archived: count("archived"),
    },
    recent,
  };
}

export async function createPage(
  actor: Actor,
  siteId: string,
  page: CreatePageInput,
): Promise<Page | null> {
  const { slug, title, status = "draft", hasSubpage } = page;

  if (!(await getSiteById(actor, siteId))) return null;

  try {
    const last = await prisma.page.aggregate({
      where: { siteId },
      _max: { position: true },
    });
    const position = (last._max.position ?? -1) + 1;

    return await prisma.page.create({
      data: { siteId, slug, title, status, hasSubpage, position },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new SlugConflictError(slug);
    }
    throw error;
  }
}

export async function getPageById(
  actor: Actor,
  id: string,
): Promise<Page | null> {
  return prisma.page.findUnique({
    where: { id, site: accessibleSites(actor) },
  });
}

export async function patchPage(
  actor: Actor,
  id: string,
  updates: UpdatePageInput,
): Promise<Page | null> {
  const { slug, title, status, hasSubpage } = updates;

  try {
    return await prisma.page.update({
      where: {
        id,
        site: accessibleSites(actor),
        // Warunek jest częścią zapisu, więc publikacja w innej karcie
        // nie wciśnie się między sprawdzenie a zmianę adresu.
        ...(slug !== undefined && {
          OR: [{ slug }, { status: { not: "published" } }],
        }),
      },
      data: { slug, title, status, hasSubpage },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        const lockedPage = slug !== undefined && (await getPageById(actor, id));
        if (lockedPage) throw new SlugLockedError();
        return null;
      }
      if (error.code === "P2002" && slug) throw new SlugConflictError(slug);
    }
    throw error;
  }
}

// `null` oznacza brak witryny lub dostępu do niej.
export async function reorderPages(
  actor: Actor,
  siteId: string,
  pageIds: string[],
): Promise<Page[] | null> {
  if (!(await getSiteById(actor, siteId))) return null;

  return prisma.$transaction(async (tx) => {
    // Równoległe zmiany kolejności czekają na siebie.
    await tx.$queryRaw`
      SELECT id FROM sites WHERE id = ${siteId}::uuid FOR UPDATE
    `;
    const existing = await tx.page.findMany({
      where: { siteId },
      select: { id: true },
    });
    const requested = new Set(pageIds);
    const isSameSet =
      requested.size === pageIds.length &&
      pageIds.length === existing.length &&
      existing.every(({ id }) => requested.has(id));
    if (!isSameSet) throw new PageOrderMismatchError();

    // Zwykły zapis Prismy zmieniłby też datę edycji każdej sekcji.
    await tx.$executeRaw`
      UPDATE pages SET position = ordered.number - 1
      FROM unnest(${pageIds}::uuid[]) WITH ORDINALITY AS ordered(id, number)
      WHERE pages.id = ordered.id
    `;
    return tx.page.findMany({ where: { siteId }, orderBy: pageOrder });
  });
}

export async function deletePage(actor: Actor, id: string): Promise<boolean> {
  try {
    await prisma.page.delete({ where: { id, site: accessibleSites(actor) } });
    return true;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return false;
    }
    throw error;
  }
}
