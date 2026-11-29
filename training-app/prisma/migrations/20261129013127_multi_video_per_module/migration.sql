/*
  Warnings:

  - You are about to drop the column `videoUrl` on the `ModuleContent` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ModuleContent" DROP COLUMN "videoUrl";

-- CreateTable
CREATE TABLE "Video" (
    "id" TEXT NOT NULL,
    "contentId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Video_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Video" ADD CONSTRAINT "Video_contentId_fkey" FOREIGN KEY ("contentId") REFERENCES "ModuleContent"("id") ON DELETE CASCADE ON UPDATE CASCADE;
