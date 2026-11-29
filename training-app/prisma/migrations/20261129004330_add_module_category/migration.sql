-- AlterTable
ALTER TABLE "TrainingModule" ADD COLUMN     "category" TEXT NOT NULL DEFAULT 'General',
ADD COLUMN     "order" INTEGER NOT NULL DEFAULT 0;
