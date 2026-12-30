-- CreateTable
CREATE TABLE "tony_nominations" (
    "id" SERIAL NOT NULL,
    "year" INTEGER NOT NULL,
    "category" TEXT NOT NULL,
    "production_name" TEXT NOT NULL,
    "nominee" TEXT,
    "role" TEXT,
    "won" BOOLEAN NOT NULL DEFAULT false,
    "show_id" INTEGER,

    CONSTRAINT "tony_nominations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "tony_nominations_year_idx" ON "tony_nominations"("year");

-- CreateIndex
CREATE INDEX "tony_nominations_show_id_idx" ON "tony_nominations"("show_id");

-- AddForeignKey
ALTER TABLE "tony_nominations" ADD CONSTRAINT "tony_nominations_show_id_fkey" FOREIGN KEY ("show_id") REFERENCES "shows"("show_id") ON DELETE SET NULL ON UPDATE CASCADE;

