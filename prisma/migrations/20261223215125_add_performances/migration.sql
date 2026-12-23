-- AlterTable
ALTER TABLE "shows" ADD COLUMN     "opening_date" TIMESTAMP(3),
ADD COLUMN     "preview_date" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "performances" (
    "id" SERIAL NOT NULL,
    "user_id" TEXT NOT NULL,
    "show_id" INTEGER NOT NULL,
    "date" DATE NOT NULL,
    "time" TEXT NOT NULL,
    "status" TEXT,
    "purchase_method" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "performances_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "performances_user_id_idx" ON "performances"("user_id");

-- CreateIndex
CREATE INDEX "performances_show_id_idx" ON "performances"("show_id");

-- AddForeignKey
ALTER TABLE "performances" ADD CONSTRAINT "performances_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "performances" ADD CONSTRAINT "performances_show_id_fkey" FOREIGN KEY ("show_id") REFERENCES "shows"("show_id") ON DELETE RESTRICT ON UPDATE CASCADE;

