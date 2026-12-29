-- CreateEnum
CREATE TYPE "user_role" AS ENUM ('admin', 'client');

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "role" "user_role" NOT NULL DEFAULT 'client';

-- Dotychczasowe konta miały pełny dostęp do panelu, więc zostają administratorami.
UPDATE "users" SET "role" = 'admin';

-- CreateTable
CREATE TABLE "sites" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_members" (
    "site_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,

    CONSTRAINT "site_members_pkey" PRIMARY KEY ("site_id","user_id")
);

-- Istniejące strony trafiają do pierwszej witryny. Pusta baza jej nie dostaje.
ALTER TABLE "pages" ADD COLUMN     "site_id" UUID;
INSERT INTO "sites" ("name") SELECT 'Moja witryna' WHERE EXISTS (SELECT 1 FROM "pages");
UPDATE "pages" SET "site_id" = (SELECT "id" FROM "sites");
ALTER TABLE "pages" ALTER COLUMN "site_id" SET NOT NULL;

-- Najstarsza baza ma tę unikalność jako ograniczenie, a bazy utworzone
-- z migracji jako sam indeks.
ALTER TABLE "pages" DROP CONSTRAINT IF EXISTS "pages_slug_key";
DROP INDEX IF EXISTS "pages_slug_key";

-- CreateIndex
CREATE UNIQUE INDEX "pages_site_id_slug_key" ON "pages"("site_id", "slug");

-- CreateIndex
CREATE INDEX "site_members_user_id_idx" ON "site_members"("user_id");

-- AddForeignKey
ALTER TABLE "pages" ADD CONSTRAINT "pages_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_members" ADD CONSTRAINT "site_members_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_members" ADD CONSTRAINT "site_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
