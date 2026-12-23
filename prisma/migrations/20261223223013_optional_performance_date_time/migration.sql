-- AlterTable
ALTER TABLE "performances" ADD COLUMN     "date_precision" TEXT NOT NULL DEFAULT 'day',
ALTER COLUMN "date" DROP NOT NULL,
ALTER COLUMN "time" DROP NOT NULL;

