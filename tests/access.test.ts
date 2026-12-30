import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { Actor } from "@/lib/auth/access";
import {
  ForbiddenError,
  PageOrderMismatchError,
  SlugConflictError,
} from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import {
  createBlock,
  deleteBlock,
  listBlocks,
  patchBlock,
  reorderBlocks,
} from "@/lib/repositories/blocks";
import {
  createPage,
  deletePage,
  getPageById,
  getPagesSummary,
  listPages,
  patchPage,
  reorderPages,
  searchPages,
} from "@/lib/repositories/pages";
import { getPublicSite } from "@/lib/repositories/public-site";
import {
  createSite,
  getSiteById,
  listSites,
  setSiteLogo,
  updateSite,
} from "@/lib/repositories/sites";
import { getFile, saveFile } from "@/lib/storage";
import { createBlockSchema, updateBlockSchema } from "@/lib/validation/block";

const noFilters = { query: "", status: undefined };
const hero = {
  type: "hero" as const,
  data: { title: "Tytuł", text: "Tekst", layout: "photoRight" as const },
};

let admin: Actor;
let florist: Actor;
let outsider: Actor;
let floristSite: string;
let dentistSite: string;
let floristPage: string;
let dentistPage: string;
let dentistBlock: string;

// Usuwa wszystko, więc sama sprawdza bazę: `after` działa też po błędzie
// w `before`.
async function clear() {
  const [{ name } = { name: "" }] = await prisma.$queryRaw<{ name: string }[]>`
    SELECT current_database() AS name
  `;
  assert.match(name, /_test$/, "Uruchom testy przez `npm test`");

  await prisma.page.deleteMany();
  await prisma.site.deleteMany();
  await prisma.user.deleteMany();
}

before(async () => {
  await clear();

  const user = (role: Actor["role"], email: string) =>
    prisma.user.create({ data: { email, role, passwordHash: "-" } });

  admin = await user("admin", "admin@example.com");
  florist = await user("client", "florist@example.com");
  outsider = await user("client", "outsider@example.com");
  floristSite = (await createSite(admin, { name: "Kwiaciarnia" })).id;
  dentistSite = (await createSite(admin, { name: "Dentysta" })).id;
  await prisma.siteMember.create({
    data: { siteId: floristSite, userId: florist.id },
  });

  const page = { title: "O nas", slug: "o-nas" };
  floristPage = (await createPage(admin, floristSite, page))!.id;
  dentistPage = (await createPage(admin, dentistSite, page))!.id;
  dentistBlock = (await createBlock(admin, dentistPage, hero))!.id;
});

after(async () => {
  await clear();
  await prisma.$disconnect();
});

test("administrator widzi wszystkie witryny, klient tylko przypisane", async () => {
  const names = async (actor: Actor) =>
    (await listSites(actor)).map(({ name }) => name);

  assert.deepEqual(await names(admin), ["Dentysta", "Kwiaciarnia"]);
  assert.deepEqual(await names(florist), ["Kwiaciarnia"]);
  assert.deepEqual(await names(outsider), []);
  assert.equal(await getSiteById(florist, dentistSite), null);
});

test("tylko administrator zakłada witryny i zmienia ich nazwy", async () => {
  await assert.rejects(createSite(florist, { name: "X" }), ForbiddenError);
  // Także własnej witryny.
  await assert.rejects(
    updateSite(florist, floristSite, { name: "X" }),
    ForbiddenError,
  );
  assert.ok(await updateSite(admin, floristSite, { name: "Kwiaciarnia" }));
});

test("klient zmienia ustawienia tylko swojej witryny", async () => {
  const week = [{ open: "09:00", close: "17:00" }, ...Array(6).fill(null)];

  const site = await updateSite(florist, floristSite, {
    phone: "600 000 000",
    color: "pink",
    openingHours: week,
  });
  assert.equal(site?.phone, "600 000 000");
  assert.equal(site?.color, "pink");
  assert.deepEqual(site?.openingHours, week);

  // Pominięte pola zostają, a `null` je usuwa.
  const cleared = await updateSite(florist, floristSite, {
    openingHours: null,
  });
  assert.equal(cleared?.openingHours, null);
  assert.equal(cleared?.phone, "600 000 000");

  assert.equal(await updateSite(florist, dentistSite, { color: "pink" }), null);
  assert.equal((await getSiteById(admin, dentistSite))?.color, "teal");
});

test("nowe logo zastępuje plik poprzedniego, cudzego nie da się zmienić", async () => {
  const upload = () => saveFile(new Uint8Array([1, 2, 3]), "png");
  const first = await upload();
  const second = await upload();

  assert.equal((await setSiteLogo(florist, floristSite, first))?.logo, first);
  assert.ok(await getFile(first));
  assert.equal((await setSiteLogo(florist, floristSite, second))?.logo, second);
  assert.equal(await getFile(first), null);

  assert.equal(await setSiteLogo(outsider, floristSite, null), null);
  assert.ok(await getFile(second));

  assert.equal((await setSiteLogo(florist, floristSite, null))?.logo, null);
  assert.equal(await getFile(second), null);
});

test("klient pracuje na stronach i blokach swojej witryny", async () => {
  assert.equal((await listPages(florist, floristSite))?.length, 1);
  assert.ok(await getPageById(florist, floristPage));
  assert.equal((await getPagesSummary(florist, floristSite)).recent.length, 1);
  assert.ok(await patchPage(florist, floristPage, { title: "Nowy tytuł" }));

  const block = await createBlock(florist, floristPage, hero);
  assert.ok(block);
  assert.equal((await listBlocks(florist, floristPage)).length, 1);
  assert.ok(await reorderBlocks(florist, floristPage, [block.id]));
  assert.equal(await deleteBlock(florist, floristPage, block.id), true);

  const page = { title: "Śluby", slug: "sluby" };
  const created = await createPage(florist, floristSite, page);
  assert.ok(created);
  assert.equal(await deletePage(florist, created.id), true);
});

test("klient nie odczyta ani nie zmieni stron cudzej witryny", async () => {
  const page = { title: "Obca", slug: "obca" };

  assert.equal(await listPages(florist, dentistSite), null);
  assert.deepEqual(await searchPages(florist, dentistSite, noFilters), []);
  assert.deepEqual(await getPagesSummary(florist, dentistSite), {
    counts: { published: 0, draft: 0, archived: 0 },
    recent: [],
  });
  assert.equal(await createPage(florist, dentistSite, page), null);
  assert.equal(await getPageById(florist, dentistPage), null);
  assert.equal(await patchPage(florist, dentistPage, { title: "X" }), null);
  assert.equal(await patchPage(florist, dentistPage, { slug: "x" }), null);
  // Blokada adresu opublikowanej strony nie może zdradzić, że ona istnieje.
  await patchPage(admin, dentistPage, { status: "published" });
  assert.equal(await patchPage(florist, dentistPage, { slug: "x" }), null);
  assert.equal(await deletePage(florist, dentistPage), false);

  const untouched = await getPageById(admin, dentistPage);
  assert.equal(untouched?.title, "O nas");
  assert.equal(untouched?.slug, "o-nas");
});

test("klient nie odczyta ani nie zmieni bloków cudzej witryny", async () => {
  const update = { type: "hero" as const, data: { title: "X" } };

  assert.deepEqual(await listBlocks(florist, dentistPage), []);
  assert.equal(await createBlock(florist, dentistPage, hero), null);
  assert.equal(
    await patchBlock(florist, dentistPage, dentistBlock, update),
    null,
  );
  assert.equal(await reorderBlocks(florist, dentistPage, [dentistBlock]), null);
  assert.equal(await deleteBlock(florist, dentistPage, dentistBlock), false);
  // Własna strona w adresie nie daje dostępu do cudzego bloku.
  assert.equal(
    await patchBlock(florist, floristPage, dentistBlock, update),
    null,
  );
  assert.equal(await deleteBlock(florist, floristPage, dentistBlock), false);

  const [block] = await listBlocks(admin, dentistPage);
  assert.deepEqual(block?.data, hero.data);
});

test("pulpit liczy strony tylko jednej witryny", async () => {
  const site = await createSite(admin, { name: "Pulpit" });
  for (const [index, status] of (
    ["published", "published", "draft", "draft", "draft", "archived"] as const
  ).entries()) {
    const slug = `strona-${index}`;
    await createPage(admin, site.id, { title: slug, slug, status });
  }

  // Edycja najstarszej strony przenosi ją na początek listy.
  const oldest = (await listPages(admin, site.id))![0]!;
  await patchPage(admin, oldest.id, { title: "Zmieniona" });

  const { counts, recent } = await getPagesSummary(admin, site.id);
  assert.deepEqual(counts, { published: 2, draft: 3, archived: 1 });
  assert.deepEqual(
    recent.map(({ slug }) => slug),
    ["strona-0", "strona-5", "strona-4", "strona-3", "strona-2"],
  );
});

test("ten sam adres może powtórzyć się w innej witrynie, ale nie w tej samej", async () => {
  await assert.rejects(
    createPage(florist, floristSite, { title: "Kopia", slug: "o-nas" }),
    SlugConflictError,
  );
});

test("adres witryny powstaje z nazwy i nie powtarza się", async () => {
  const slugOf = async (name: string) =>
    (await createSite(admin, { name })).slug;

  assert.equal(await slugOf("Zażółć Gęślą"), "zazolc-gesla");
  assert.equal(await slugOf("Zażółć gęślą!"), "zazolc-gesla-2");
  assert.equal(await slugOf("Admin"), "admin-2");
  assert.equal(await slugOf("!!!"), "witryna");

  await assert.rejects(
    updateSite(florist, floristSite, { slug: "nowy" }),
    ForbiddenError,
  );
  await assert.rejects(
    updateSite(admin, floristSite, { slug: "zazolc-gesla" }),
    SlugConflictError,
  );
});

test("kolejność sekcji zmienia tylko osoba z dostępem i tylko w całości", async () => {
  const { id } = await createSite(admin, { name: "Kolejność" });
  const add = async (slug: string) =>
    (await createPage(admin, id, { title: slug, slug }))!;
  const [a, b, c] = [await add("a"), await add("b"), await add("c")];
  const slugs = async () =>
    (await listPages(admin, id))!.map(({ slug }) => slug);
  assert.deepEqual(await slugs(), ["a", "b", "c"]);

  assert.ok(await reorderPages(admin, id, [c.id, a.id, b.id]));
  assert.deepEqual(await slugs(), ["c", "a", "b"]);
  // Zmiana kolejności to nie edycja treści.
  assert.deepEqual((await getPageById(admin, a.id))?.updatedAt, a.updatedAt);

  assert.equal(await reorderPages(florist, id, [a.id, b.id, c.id]), null);
  for (const ids of [
    [a.id, b.id],
    [a.id, a.id, b.id],
    [a.id, b.id, dentistPage],
  ]) {
    await assert.rejects(reorderPages(admin, id, ids), PageOrderMismatchError);
  }
  assert.deepEqual(await slugs(), ["c", "a", "b"]);
});

test("odwiedzający widzi tylko opublikowane sekcje z blokami", async () => {
  const { id, slug } = await createSite(admin, { name: "Publiczna" });
  for (const status of ["published", "draft", "archived"] as const) {
    const page = await createPage(admin, id, {
      title: status,
      slug: status,
      status,
    });
    await createBlock(admin, page!.id, hero);
  }
  await createPage(admin, id, {
    title: "Pusta",
    slug: "pusta",
    status: "published",
  });

  const site = await getPublicSite(slug);
  assert.deepEqual(
    site?.sections.map(({ slug }) => slug),
    ["published"],
  );
  assert.equal(await getPublicSite("nie-ma"), null);
  assert.equal(await getPublicSite("\0"), null);
});

test("zmiana tytułu bloku zostawia jego układ, a brak układu ma wartość domyślną", async () => {
  const { id } = (await createPage(admin, floristSite, {
    title: "Układy",
    slug: "uklady",
    status: "published",
  }))!;
  const created = (await createBlock(admin, id, {
    type: "hero",
    data: { ...hero.data, layout: "background" },
  }))!;

  const update = updateBlockSchema.parse({
    type: "hero",
    data: { title: "Nowy" },
  });
  const updated = await patchBlock(admin, id, created.id, update);
  assert.deepEqual(updated?.data, {
    title: "Nowy",
    text: "Tekst",
    layout: "background",
  });

  const old = createBlockSchema.parse({
    type: "hero",
    data: { title: "Tytuł", text: "Tekst" },
  });
  assert.equal(old.type === "hero" && old.data.layout, "photoRight");

  const page = await patchPage(admin, id, { titleLayout: "above" });
  assert.equal(page?.title, "Układy");
  assert.equal(page?.status, "published");

  const { slug } = (await getSiteById(admin, floristSite))!;
  const section = (await getPublicSite(slug))?.sections.find(
    (item) => item.id === id,
  );
  assert.equal(section?.titleLayout, "above");
});
