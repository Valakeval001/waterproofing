-- AlterTable
ALTER TABLE "Service" ADD COLUMN     "videoPosterId" TEXT,
ADD COLUMN     "videoTitle" TEXT,
ADD COLUMN     "videoUrl" TEXT;

-- AddForeignKey
ALTER TABLE "Service" ADD CONSTRAINT "Service_videoPosterId_fkey" FOREIGN KEY ("videoPosterId") REFERENCES "MediaAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

