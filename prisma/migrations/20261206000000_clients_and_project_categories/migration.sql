-- Clients + multi-category projects.
-- Data-preserving: existing project categories and (permitted) client names are migrated
-- before the old columns are dropped.

-- 1. New columns / tables -----------------------------------------------------
ALTER TABLE "MediaAsset" ADD COLUMN "credit" TEXT;

CREATE TABLE "Client" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "website" TEXT,
    "logoId" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Client_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Client_name_key" ON "Client"("name");
CREATE UNIQUE INDEX "Client_slug_key" ON "Client"("slug");
ALTER TABLE "Client" ADD CONSTRAINT "Client_logoId_fkey" FOREIGN KEY ("logoId") REFERENCES "MediaAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "ProjectCategoryRelation" (
    "projectId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    CONSTRAINT "ProjectCategoryRelation_pkey" PRIMARY KEY ("projectId","categoryId")
);
CREATE INDEX "ProjectCategoryRelation_categoryId_idx" ON "ProjectCategoryRelation"("categoryId");
ALTER TABLE "ProjectCategoryRelation" ADD CONSTRAINT "ProjectCategoryRelation_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProjectCategoryRelation" ADD CONSTRAINT "ProjectCategoryRelation_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "ProjectCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Project" ADD COLUMN "clientId" TEXT;
CREATE INDEX "Project_clientId_idx" ON "Project"("clientId");
ALTER TABLE "Project" ADD CONSTRAINT "Project_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- 2. Data migration -----------------------------------------------------------
-- Single category -> relation row.
INSERT INTO "ProjectCategoryRelation" ("projectId", "categoryId")
SELECT "id", "categoryId" FROM "Project" WHERE "categoryId" IS NOT NULL;

-- Client names that were approved for public display become Client records.
INSERT INTO "Client" ("id", "name", "slug", "updatedAt")
SELECT DISTINCT ON (lower(trim("clientName")))
       'mig_' || md5(lower(trim("clientName"))),
       trim("clientName"),
       trim(both '-' from regexp_replace(lower(trim("clientName")), '[^a-z0-9]+', '-', 'g')),
       CURRENT_TIMESTAMP
FROM "Project"
WHERE "showClientName" = true AND "clientName" IS NOT NULL AND trim("clientName") <> '';

UPDATE "Project" p
SET "clientId" = 'mig_' || md5(lower(trim(p."clientName")))
WHERE p."showClientName" = true AND p."clientName" IS NOT NULL AND trim(p."clientName") <> '';

-- 3. Drop superseded columns ----------------------------------------------------
ALTER TABLE "Project" DROP CONSTRAINT "Project_categoryId_fkey";
DROP INDEX "Project_categoryId_idx";
ALTER TABLE "Project" DROP COLUMN "categoryId",
DROP COLUMN "clientName",
DROP COLUMN "showClientName";
