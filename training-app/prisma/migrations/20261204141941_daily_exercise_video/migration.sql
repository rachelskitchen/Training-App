/*
  Warnings:

  - Added the required column `videoUrlEn` to the `DailyExercise` table without a default value. This is not possible if the table is not empty.
  - Added the required column `videoUrlEs` to the `DailyExercise` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "DailyExercise" ADD COLUMN     "videoUrlEn" TEXT NOT NULL,
ADD COLUMN     "videoUrlEs" TEXT NOT NULL,
ALTER COLUMN "bodyEn" DROP NOT NULL,
ALTER COLUMN "bodyEs" DROP NOT NULL;
