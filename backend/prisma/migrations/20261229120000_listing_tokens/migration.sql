-- Optional limited-meal token system for volunteer food listings
ALTER TABLE "listings" ADD COLUMN IF NOT EXISTS "token_system_enabled" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "listings" ADD COLUMN IF NOT EXISTS "total_tokens" INTEGER;
ALTER TABLE "listings" ADD CONSTRAINT "listings_total_tokens_positive" CHECK ("total_tokens" IS NULL OR ("total_tokens" >= 1 AND "total_tokens" <= 5000));

CREATE TABLE "listing_tokens" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "listing_id" UUID NOT NULL,
    "token_date" DATE NOT NULL,
    "token_number" INTEGER NOT NULL,
    "token_code" VARCHAR(24) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "listing_tokens_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "listing_tokens_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "listings"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "listing_tokens_token_code_key" ON "listing_tokens"("token_code");
CREATE UNIQUE INDEX "listing_tokens_listing_id_token_date_token_number_key" ON "listing_tokens"("listing_id", "token_date", "token_number");
CREATE INDEX "listing_tokens_listing_id_token_date_idx" ON "listing_tokens"("listing_id", "token_date");
