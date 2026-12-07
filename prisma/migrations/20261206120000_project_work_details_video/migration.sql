-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "purpose" TEXT,
ADD COLUMN     "videoPosterId" TEXT,
ADD COLUMN     "videoUrl" TEXT,
ADD COLUMN     "workExecuted" TEXT;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_videoPosterId_fkey" FOREIGN KEY ("videoPosterId") REFERENCES "MediaAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

