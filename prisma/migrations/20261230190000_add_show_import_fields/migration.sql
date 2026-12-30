-- AlterTable
ALTER TABLE "shows" ADD COLUMN     "closing_is_scheduled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "company" TEXT,
ADD COLUMN     "import_key" TEXT,
ADD COLUMN     "imported_data" JSONB,
ADD COLUMN     "performance_dates" DATE[],
ADD COLUMN     "slug" TEXT,
ALTER COLUMN "location_address" DROP NOT NULL,
ALTER COLUMN "is_currently_running" DROP NOT NULL,
ALTER COLUMN "closing_date" SET DATA TYPE DATE,
ALTER COLUMN "has_in_person_rush" DROP NOT NULL,
ALTER COLUMN "opening_date" SET DATA TYPE DATE,
ALTER COLUMN "preview_date" SET DATA TYPE DATE;

-- CreateIndex
CREATE UNIQUE INDEX "shows_import_key_key" ON "shows"("import_key");

