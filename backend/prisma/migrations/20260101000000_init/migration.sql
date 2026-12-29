-- Enable PostGIS and UUID helpers
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create Enums
CREATE TYPE "RoleName" AS ENUM ('CONTRIBUTOR', 'ADMIN');
CREATE TYPE "ListingStatus" AS ENUM ('PENDING', 'PUBLISHED_UNVERIFIED', 'VERIFIED', 'EXPIRED', 'REJECTED', 'SUSPENDED');
CREATE TYPE "ListingType" AS ENUM ('ONE_TIME', 'RECURRING');
CREATE TYPE "ScheduleFrequency" AS ENUM ('ONE_TIME', 'DAILY', 'WEEKDAYS', 'WEEKLY', 'CUSTOM');
CREATE TYPE "ExceptionType" AS ENUM ('CANCELLED', 'COMPLETED', 'EXTRA');
CREATE TYPE "ReportReason" AS ENUM ('WRONG_LOCATION', 'WRONG_TIME', 'NO_LONGER_OPERATING', 'NOT_FREE', 'DUPLICATE', 'SPAM', 'INAPPROPRIATE', 'OTHER');
CREATE TYPE "ReportStatus" AS ENUM ('OPEN', 'REVIEWED', 'RESOLVED', 'DISMISSED');
CREATE TYPE "OrgMemberRole" AS ENUM ('OWNER', 'MEMBER');

-- Create Tables
CREATE TABLE "roles" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" "RoleName" NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");

CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "password_hash" TEXT,
    "google_id" TEXT,
    "preferred_lang" VARCHAR(8) NOT NULL DEFAULT 'en',
    "role_id" UUID NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "email_verified" BOOLEAN NOT NULL DEFAULT false,
    "token_version" INTEGER NOT NULL DEFAULT 0,
    "last_login_at" TIMESTAMP(3),
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "users_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "users_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE UNIQUE INDEX "users_google_id_key" ON "users"("google_id");
CREATE INDEX "users_role_id_idx" ON "users"("role_id");
CREATE INDEX "users_deleted_at_idx" ON "users"("deleted_at");

CREATE TABLE "organisations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "website" TEXT,
    "phone" TEXT,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "organisations_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "organisations_slug_key" ON "organisations"("slug");
CREATE INDEX "organisations_name_idx" ON "organisations"("name");
CREATE INDEX "organisations_deleted_at_idx" ON "organisations"("deleted_at");

CREATE TABLE "organisation_members" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "organisation_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "member_role" "OrgMemberRole" NOT NULL DEFAULT 'MEMBER',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "organisation_members_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "organisation_members_organisation_id_fkey" FOREIGN KEY ("organisation_id") REFERENCES "organisations"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "organisation_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "organisation_members_organisation_id_user_id_key" ON "organisation_members"("organisation_id", "user_id");

CREATE TABLE "categories" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "categories_slug_key" ON "categories"("slug");
CREATE INDEX "categories_is_active_display_order_idx" ON "categories"("is_active", "display_order");

CREATE TABLE "states" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "code" VARCHAR(8) NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "is_ut" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "states_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "states_code_key" ON "states"("code");
CREATE UNIQUE INDEX "states_name_key" ON "states"("name");
CREATE UNIQUE INDEX "states_slug_key" ON "states"("slug");

CREATE TABLE "districts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "state_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "districts_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "districts_state_id_fkey" FOREIGN KEY ("state_id") REFERENCES "states"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "districts_slug_key" ON "districts"("slug");
CREATE UNIQUE INDEX "districts_state_id_name_key" ON "districts"("state_id", "name");
CREATE INDEX "districts_state_id_idx" ON "districts"("state_id");

CREATE TABLE "cities" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "state_id" UUID NOT NULL,
    "district_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "is_popular" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "cities_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "cities_state_id_fkey" FOREIGN KEY ("state_id") REFERENCES "states"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "cities_district_id_fkey" FOREIGN KEY ("district_id") REFERENCES "districts"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "cities_slug_key" ON "cities"("slug");
CREATE UNIQUE INDEX "cities_district_id_name_key" ON "cities"("district_id", "name");
CREATE INDEX "cities_state_id_idx" ON "cities"("state_id");
CREATE INDEX "cities_district_id_idx" ON "cities"("district_id");
CREATE INDEX "cities_is_popular_idx" ON "cities"("is_popular");

CREATE TABLE "listing_locations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "organisation_id" UUID,
    "state_id" UUID NOT NULL,
    "district_id" UUID NOT NULL,
    "city_id" UUID NOT NULL,
    "locality" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "pin_code" VARCHAR(12),
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "geo_point" geography(Point, 4326),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "listing_locations_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "listing_locations_organisation_id_fkey" FOREIGN KEY ("organisation_id") REFERENCES "organisations"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "listing_locations_state_id_fkey" FOREIGN KEY ("state_id") REFERENCES "states"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "listing_locations_district_id_fkey" FOREIGN KEY ("district_id") REFERENCES "districts"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "listing_locations_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "listing_locations_lat_range" CHECK ("latitude" >= -90 AND "latitude" <= 90),
    CONSTRAINT "listing_locations_lng_range" CHECK ("longitude" >= -180 AND "longitude" <= 180)
);
CREATE INDEX "listing_locations_state_id_idx" ON "listing_locations"("state_id");
CREATE INDEX "listing_locations_district_id_idx" ON "listing_locations"("district_id");
CREATE INDEX "listing_locations_city_id_idx" ON "listing_locations"("city_id");
CREATE INDEX "listing_locations_pin_code_idx" ON "listing_locations"("pin_code");
CREATE INDEX "listing_locations_locality_idx" ON "listing_locations"("locality");
CREATE INDEX "listing_locations_geo_point_idx" ON "listing_locations" USING GIST ("geo_point");

-- Keep PostGIS geography column automatically synced with latitude/longitude
CREATE OR REPLACE FUNCTION sync_listing_location_geo_point()
RETURNS TRIGGER AS $$
BEGIN
    NEW.geo_point := ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::geography;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sync_listing_location_geo_point
BEFORE INSERT OR UPDATE OF latitude, longitude ON "listing_locations"
FOR EACH ROW EXECUTE FUNCTION sync_listing_location_geo_point();

CREATE TABLE "listings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "instructions" TEXT,
    "language_code" VARCHAR(8) NOT NULL DEFAULT 'en',
    "category_id" UUID NOT NULL,
    "location_id" UUID NOT NULL,
    "organisation_id" UUID,
    "created_by_id" UUID NOT NULL,
    "verified_by_id" UUID,
    "listing_type" "ListingType" NOT NULL,
    "status" "ListingStatus" NOT NULL DEFAULT 'PUBLISHED_UNVERIFIED',
    "contact_phone" VARCHAR(32),
    "show_contact_phone" BOOLEAN NOT NULL DEFAULT false,
    "website" TEXT,
    "needs_reconfirmation" BOOLEAN NOT NULL DEFAULT false,
    "last_confirmed_at" TIMESTAMP(3),
    "verified_at" TIMESTAMP(3),
    "verification_notes" TEXT,
    "moderation_reason" TEXT,
    "duplicate_of_id" UUID,
    "map_click_count" INTEGER NOT NULL DEFAULT 0,
    "view_count" INTEGER NOT NULL DEFAULT 0,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "listings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "listings_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "listings_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "listing_locations"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "listings_organisation_id_fkey" FOREIGN KEY ("organisation_id") REFERENCES "organisations"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "listings_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "listings_verified_by_id_fkey" FOREIGN KEY ("verified_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "listings_duplicate_of_id_fkey" FOREIGN KEY ("duplicate_of_id") REFERENCES "listings"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "listings_slug_key" ON "listings"("slug");
CREATE INDEX "listings_status_deleted_at_idx" ON "listings"("status", "deleted_at");
CREATE INDEX "listings_category_id_status_idx" ON "listings"("category_id", "status");
CREATE INDEX "listings_location_id_idx" ON "listings"("location_id");
CREATE INDEX "listings_created_by_id_idx" ON "listings"("created_by_id");
CREATE INDEX "listings_listing_type_status_idx" ON "listings"("listing_type", "status");
CREATE INDEX "listings_created_at_idx" ON "listings"("created_at");
CREATE INDEX "listings_needs_reconfirmation_idx" ON "listings"("needs_reconfirmation");

CREATE TABLE "listing_schedules" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "listing_id" UUID NOT NULL,
    "frequency" "ScheduleFrequency" NOT NULL,
    "days_of_week" INTEGER[] NOT NULL DEFAULT ARRAY[]::INTEGER[],
    "start_date" DATE NOT NULL,
    "end_date" DATE,
    "start_time" VARCHAR(5) NOT NULL,
    "end_time" VARCHAR(5) NOT NULL,
    "timezone" VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
    "label" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "listing_schedules_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "listing_schedules_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "listings"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "listing_schedules_listing_id_is_active_idx" ON "listing_schedules"("listing_id", "is_active");
CREATE INDEX "listing_schedules_start_date_end_date_idx" ON "listing_schedules"("start_date", "end_date");
CREATE INDEX "listing_schedules_frequency_is_active_idx" ON "listing_schedules"("frequency", "is_active");

CREATE TABLE "listing_exceptions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "listing_id" UUID NOT NULL,
    "exception_date" DATE NOT NULL,
    "type" "ExceptionType" NOT NULL,
    "note" TEXT,
    "start_time" VARCHAR(5),
    "end_time" VARCHAR(5),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "listing_exceptions_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "listing_exceptions_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "listings"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "listing_exceptions_listing_id_exception_date_key" ON "listing_exceptions"("listing_id", "exception_date");
CREATE INDEX "listing_exceptions_exception_date_idx" ON "listing_exceptions"("exception_date");

CREATE TABLE "listing_reports" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "listing_id" UUID NOT NULL,
    "reporter_id" UUID,
    "reason" "ReportReason" NOT NULL,
    "details" TEXT,
    "status" "ReportStatus" NOT NULL DEFAULT 'OPEN',
    "resolved_note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "listing_reports_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "listing_reports_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "listings"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "listing_reports_reporter_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "listing_reports_listing_id_status_idx" ON "listing_reports"("listing_id", "status");
CREATE INDEX "listing_reports_status_created_at_idx" ON "listing_reports"("status", "created_at");

CREATE TABLE "listing_confirmations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "listing_id" UUID NOT NULL,
    "confirmed_by_id" UUID,
    "source" VARCHAR(32) NOT NULL DEFAULT 'contributor',
    "note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "listing_confirmations_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "listing_confirmations_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "listings"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "listing_confirmations_confirmed_by_id_fkey" FOREIGN KEY ("confirmed_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "listing_confirmations_listing_id_created_at_idx" ON "listing_confirmations"("listing_id", "created_at");

CREATE TABLE "listing_images" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "listing_id" UUID NOT NULL,
    "storage_key" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "alt_text" TEXT,
    "mime_type" VARCHAR(64) NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "listing_images_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "listing_images_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "listings"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "listing_images_listing_id_idx" ON "listing_images"("listing_id");

CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "actor_id" UUID,
    "action" VARCHAR(64) NOT NULL,
    "entity_type" VARCHAR(64) NOT NULL,
    "entity_id" VARCHAR(64),
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "audit_logs_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "audit_logs_entity_type_entity_id_idx" ON "audit_logs"("entity_type", "entity_id");
CREATE INDEX "audit_logs_actor_id_idx" ON "audit_logs"("actor_id");
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs"("created_at");

CREATE TABLE "analytics_summaries" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "summary_date" DATE NOT NULL,
    "active_listings" INTEGER NOT NULL DEFAULT 0,
    "verified_count" INTEGER NOT NULL DEFAULT 0,
    "expired_count" INTEGER NOT NULL DEFAULT 0,
    "open_reports" INTEGER NOT NULL DEFAULT 0,
    "new_submissions" INTEGER NOT NULL DEFAULT 0,
    "total_map_clicks" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "analytics_summaries_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "analytics_summaries_summary_date_key" ON "analytics_summaries"("summary_date");
