import type { Page } from "@/generated/prisma/client";
import { accessibleSites, type Actor } from "@/lib/auth/access";
import { SlugConflictError, SlugLockedError } from "@/lib/errors";
import type {
  CreatePageInput,
  PageFilters,
  UpdatePageInput,
} from "@/lib/validation/page";
import { prisma } from "@/lib/prisma";
import { getSiteById } from "@/lib/repositories/sites";
import { Prisma } from "@/generated/prisma/client";

// `null` oznacza, że witryna nie istnieje albo ta osoba nie ma do niej dostępu.
export async function listPages(
  actor: Actor,
  siteId: string,
): Promise<Page[] | null> {
  if (!(await getSiteById(actor, siteId))) return null;

  return prisma.page.findMany({
    where: { siteId },
    orderBy: { createdAt: "desc" },
  });
}

// Lista dla panelu: ostatnio zmienione na górze.
export async function searchPages(
  actor: Actor,
  siteId: string,
  { query, status }: PageFilters,
): Promise<Page[]> {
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
    orderBy: { updatedAt: "desc" },
  });
}

export async function createPage(
  actor: Actor,
  siteId: string,
  page: CreatePageInput,
): Promise<Page | null> {
  const { slug, title, status = "draft" } = page;

  if (!(await getSiteById(actor, siteId))) return null;

  try {
    return await prisma.page.create({ data: { siteId, slug, title, status } });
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
  const { slug, title, status } = updates;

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
      data: { slug, title, status },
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
