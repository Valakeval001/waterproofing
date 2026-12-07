-- Services can have several ordered videos (e.g. "Roof Cleaning & Preparation" then
-- "Completed Waterproofing Work"). Data-preserving: any existing single service video
-- is copied into the new table before the old columns are dropped.

CREATE TABLE "ServiceVideo" (
    "id" TEXT NOT NULL,
    "serviceId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "title" TEXT,
    "description" TEXT,
    "posterId" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "ServiceVideo_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ServiceVideo_serviceId_sortOrder_idx" ON "ServiceVideo"("serviceId", "sortOrder");
ALTER TABLE "ServiceVideo" ADD CONSTRAINT "ServiceVideo_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ServiceVideo" ADD CONSTRAINT "ServiceVideo_posterId_fkey" FOREIGN KEY ("posterId") REFERENCES "MediaAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

INSERT INTO "ServiceVideo" ("id", "serviceId", "url", "title", "posterId", "sortOrder")
SELECT 'mig_sv_' || md5("id"), "id", "videoUrl", "videoTitle", "videoPosterId", 0
FROM "Service" WHERE "videoUrl" IS NOT NULL AND "videoUrl" <> '';

ALTER TABLE "Service" DROP CONSTRAINT "Service_videoPosterId_fkey";
ALTER TABLE "Service" DROP COLUMN "videoPosterId",
DROP COLUMN "videoTitle",
DROP COLUMN "videoUrl";
