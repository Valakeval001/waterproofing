-- "Work includes" list for services. Additive: existing rows get an empty list.
ALTER TABLE "Service" ADD COLUMN "scope" TEXT[] DEFAULT ARRAY[]::TEXT[];
