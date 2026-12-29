-- Allow one-click community-added cities from homepage autocomplete before state/district assignment
ALTER TABLE "cities" ALTER COLUMN "state_id" DROP NOT NULL;
ALTER TABLE "cities" ALTER COLUMN "district_id" DROP NOT NULL;
ALTER TABLE "cities" ADD COLUMN IF NOT EXISTS "is_community_added" BOOLEAN NOT NULL DEFAULT false;

-- Fast case-insensitive autocomplete lookups
CREATE INDEX IF NOT EXISTS "cities_name_idx" ON "cities"("name");
CREATE INDEX IF NOT EXISTS "cities_lower_name_idx" ON "cities"(LOWER("name"));
