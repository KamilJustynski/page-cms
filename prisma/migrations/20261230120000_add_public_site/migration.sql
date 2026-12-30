-- AlterTable
ALTER TABLE "sites" ADD COLUMN "slug" TEXT;
ALTER TABLE "pages" ADD COLUMN "has_subpage" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "position" INTEGER;

-- Adres istniejących witryn powstaje z nazwy, tak jak w `slugify`.
UPDATE "sites" SET "slug" = trim(BOTH '-' FROM left(regexp_replace(
  translate(lower("name"), 'ąćęłńóśźżĄĆĘŁŃÓŚŹŻ', 'acelnoszzacelnoszz'), '[^a-z0-9]+', '-', 'g'
), 90));
UPDATE "sites" SET "slug" = 'witryna' WHERE "slug" = '';

-- Powtórzone i zajęte przez panel adresy dostają końcówkę z identyfikatora.
UPDATE "sites" SET "slug" = "slug" || '-' || left("id"::text, 8)
WHERE "slug" IN ('admin', 'api', 'login', 'media', 'panel', 'static', 'www')
  OR "id" IN (
    SELECT "id" FROM (
      SELECT "id", row_number() OVER (PARTITION BY "slug" ORDER BY "created_at", "id") AS "copy"
      FROM "sites"
    ) AS "numbered"
    WHERE "copy" > 1
  );

-- Istniejące sekcje zachowują kolejność dodania.
UPDATE "pages" SET "position" = "numbered"."position"
FROM (
  SELECT "id", row_number() OVER (PARTITION BY "site_id" ORDER BY "created_at", "id") - 1 AS "position"
  FROM "pages"
) AS "numbered"
WHERE "pages"."id" = "numbered"."id";

ALTER TABLE "sites" ALTER COLUMN "slug" SET NOT NULL;
ALTER TABLE "pages" ALTER COLUMN "position" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "sites_slug_key" ON "sites"("slug");
