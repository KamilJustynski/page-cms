-- CreateEnum
CREATE TYPE "section_title_layout" AS ENUM ('beside', 'above', 'hidden');

-- AlterTable
ALTER TABLE "pages" ADD COLUMN "title_layout" "section_title_layout" NOT NULL DEFAULT 'beside';

-- Dotąd układ wynikał z kolejności. Istniejące treści zapisują go wprost,
-- żeby strony wyglądały tak samo jak przed zmianą.
UPDATE "pages" SET "title_layout" = 'hidden'
WHERE (
  SELECT "type" FROM "blocks"
  WHERE "page_id" = "pages"."id"
  ORDER BY "position" LIMIT 1
) = 'hero';

UPDATE "blocks" SET "data" = "data" || '{"layout": "photoLeft"}' WHERE "type" = 'hero';

-- Pierwszy blok na stronie głównej witryny miał duży tytuł i zdjęcie.
UPDATE "blocks" SET "data" = "data" || '{"layout": "opening"}'
WHERE "type" = 'hero' AND "id" IN (
  SELECT DISTINCT ON ("pages"."site_id") "blocks"."id"
  FROM "blocks" JOIN "pages" ON "pages"."id" = "blocks"."page_id"
  ORDER BY "pages"."site_id", ("pages"."status" = 'published') DESC,
    "pages"."position", "pages"."created_at", "blocks"."position"
);
