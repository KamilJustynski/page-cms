import type { Block } from "@/generated/prisma/client";
import { accessibleSites, type Actor } from "@/lib/auth/access";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { CreateBlockInput, UpdateBlockInput } from "../validation/block";
import { BlockTypeMismatchError, BlockOrderMismatchError } from "../errors";

export async function listBlocks(
  actor: Actor,
  pageId: string,
): Promise<Block[]> {
  return prisma.block.findMany({
    where: { pageId, page: { site: accessibleSites(actor) } },
    orderBy: { position: "asc" },
  });
}

// Wspólna ramka dla zapisów sekcji. Blokada wiersza strony ustawia równoległe
// zapisy w kolejkę: kolejność nie zakleszcza się na wierszach bloków, a dwie
// nowe sekcje nie dostają tej samej pozycji. Udany zapis odświeża datę strony.
// `null` oznacza brak strony (lub dostępu do niej) albo to, że `write` nie znalazło bloku.
async function writeBlocks<T>(
  actor: Actor,
  pageId: string,
  write: (tx: Prisma.TransactionClient) => Promise<T | null>,
): Promise<T | null> {
  return prisma.$transaction(async (tx) => {
    const accessible = await tx.page.findUnique({
      where: { id: pageId, site: accessibleSites(actor) },
      select: { id: true },
    });
    if (!accessible) return null;

    const pages = await tx.$queryRaw<{ id: string }[]>`
      SELECT id FROM pages WHERE id = ${pageId}::uuid FOR UPDATE
    `;
    if (pages.length === 0) return null;

    const result = await write(tx);
    if (result === null) return null;

    await tx.page.update({
      where: { id: pageId },
      data: { updatedAt: new Date() },
    });
    return result;
  });
}

export async function createBlock(
  actor: Actor,
  pageId: string,
  input: CreateBlockInput,
): Promise<Block | null> {
  const { type, data } = input;

  return writeBlocks(actor, pageId, async (tx) => {
    const last = await tx.block.aggregate({
      where: { pageId },
      _max: { position: true },
    });
    const position = last._max.position === null ? 0 : last._max.position + 1;

    return tx.block.create({ data: { pageId, type, position, data } });
  });
}

export async function patchBlock(
  actor: Actor,
  pageId: string,
  id: string,
  updates: UpdateBlockInput,
): Promise<Block | null> {
  return writeBlocks(actor, pageId, async (tx) => {
    const existing = await tx.block.findFirst({ where: { id, pageId } });
    if (!existing) return null;

    if (existing.type !== updates.type) {
      throw new BlockTypeMismatchError(existing.type, updates.type);
    }

    // `null` w aktualizacji oznacza usunięcie pola, więc nie trafia do bazy.
    const merged = Object.fromEntries(
      Object.entries({
        ...(existing.data as Prisma.JsonObject),
        ...updates.data,
      }).filter(([, value]) => value !== null),
    );

    return tx.block.update({ where: { id }, data: { data: merged } });
  });
}

export async function deleteBlock(
  actor: Actor,
  pageId: string,
  id: string,
): Promise<boolean> {
  const deleted = await writeBlocks(actor, pageId, async (tx) => {
    const { count } = await tx.block.deleteMany({ where: { id, pageId } });
    return count > 0 ? true : null;
  });

  return deleted ?? false;
}

export async function reorderBlocks(
  actor: Actor,
  pageId: string,
  blockIds: string[],
): Promise<Block[] | null> {
  return writeBlocks(actor, pageId, async (tx) => {
    const existing = await tx.block.findMany({
      where: { pageId },
      select: { id: true },
    });

    const existingIds = new Set(existing.map((block) => block.id));
    const requestedIds = new Set(blockIds);

    const isSameSet =
      blockIds.length === existingIds.size &&
      requestedIds.size === blockIds.length &&
      [...requestedIds].every((id) => existingIds.has(id));

    if (!isSameSet) {
      throw new BlockOrderMismatchError(pageId);
    }

    for (const [index, id] of blockIds.entries()) {
      await tx.block.update({ where: { id }, data: { position: index } });
    }

    return tx.block.findMany({
      where: { pageId },
      orderBy: { position: "asc" },
    });
  });
}
