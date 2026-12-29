import type { Page } from "@/generated/prisma/client";
import { SlugConflictError, SlugLockedError } from "@/lib/errors";
import type {
  CreatePageInput,
  PageFilters,
  UpdatePageInput,
} from "@/lib/validation/page";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

export async function listPages(): Promise<Page[]> {
  return prisma.page.findMany({ orderBy: { createdAt: "desc" } });
}

// Lista dla panelu: ostatnio zmienione na górze.
export async function searchPages({
  query,
  status,
}: PageFilters): Promise<Page[]> {
  // Prisma nie zabezpiecza znaków specjalnych LIKE, więc bez tego
  // wpisanie "_" albo "%" pasowałoby do każdej strony.
  const text = query.replace(/[\\%_]/g, "\\$&");

  return prisma.page.findMany({
    where: {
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

export async function createPage(page: CreatePageInput): Promise<Page> {
  const { slug, title, status = "draft" } = page;

  try {
    return await prisma.page.create({ data: { slug, title, status } });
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

export async function getPageById(id: string): Promise<Page | null> {
  return prisma.page.findUnique({ where: { id } });
}

export async function patchPage(
  id: string,
  updates: UpdatePageInput,
): Promise<Page | null> {
  const { slug, title, status } = updates;

  try {
    return await prisma.page.update({
      where: {
        id,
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
        const lockedPage = slug !== undefined && (await getPageById(id));
        if (lockedPage) throw new SlugLockedError();
        return null;
      }
      if (error.code === "P2002" && slug) throw new SlugConflictError(slug);
    }
    throw error;
  }
}

export async function deletePage(id: string): Promise<boolean> {
  try {
    await prisma.page.delete({ where: { id } });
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
