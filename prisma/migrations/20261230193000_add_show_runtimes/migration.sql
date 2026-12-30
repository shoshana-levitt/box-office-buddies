-- AlterTable
ALTER TABLE "shows" ADD COLUMN     "intermission_is_estimated" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "intermission_minutes" INTEGER,
ADD COLUMN     "show_minutes" INTEGER,
ADD COLUMN     "total_minutes" INTEGER;

