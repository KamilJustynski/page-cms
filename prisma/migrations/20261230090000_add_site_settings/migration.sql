-- CreateEnum
CREATE TYPE "site_color" AS ENUM ('red', 'green', 'yellow', 'blue', 'teal', 'purple', 'pink', 'graphite');

-- CreateEnum
CREATE TYPE "site_shape" AS ENUM ('arch', 'rounded', 'oval');

-- AlterTable
ALTER TABLE "sites" ADD COLUMN     "city" TEXT,
ADD COLUMN     "color" "site_color" NOT NULL DEFAULT 'teal',
ADD COLUMN     "email" TEXT,
ADD COLUMN     "logo" TEXT,
ADD COLUMN     "opening_hours" JSONB,
ADD COLUMN     "phone" TEXT,
ADD COLUMN     "postal_code" TEXT,
ADD COLUMN     "shape" "site_shape" NOT NULL DEFAULT 'arch',
ADD COLUMN     "street" TEXT;
