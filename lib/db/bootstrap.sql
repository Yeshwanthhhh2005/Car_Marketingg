-- Initial schema for AutoPrime. Hand-authored from the Drizzle schema files
-- so the repo has a deterministic baseline migration. Future schema changes
-- should be generated with `pnpm --filter @workspace/db run generate`.

CREATE TABLE IF NOT EXISTS "users" (
  "id" serial PRIMARY KEY,
  "name" text NOT NULL,
  "email" text UNIQUE,
  "phone" text UNIQUE,
  "password_hash" text,
  "role" text NOT NULL DEFAULT 'buyer',
  "avatar_url" text,
  "is_verified" boolean NOT NULL DEFAULT false,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "cars" (
  "id" serial PRIMARY KEY,
  "seller_id" integer,
  "title" text NOT NULL,
  "brand" text NOT NULL,
  "model" text NOT NULL,
  "year" integer NOT NULL,
  "price" real NOT NULL,
  "km_driven" integer NOT NULL,
  "fuel_type" text NOT NULL,
  "transmission" text NOT NULL,
  "body_type" text NOT NULL DEFAULT 'sedan',
  "city" text NOT NULL,
  "color" text,
  "engine_cc" integer,
  "max_power" text,
  "max_torque" text,
  "mileage" text,
  "seating_capacity" integer,
  "registration_year" integer,
  "insurance_valid" boolean DEFAULT true,
  "insurance_expiry" text,
  "previous_owners" integer DEFAULT 1,
  "ownership" integer NOT NULL DEFAULT 1,
  "description" text,
  "images" text[] NOT NULL DEFAULT '{}',
  "features" text[] DEFAULT '{}',
  "inspection_score" real DEFAULT 0,
  "is_certified" boolean NOT NULL DEFAULT false,
  "emi_starts_at" real DEFAULT 0,
  "status" text NOT NULL DEFAULT 'available',
  "is_featured" boolean DEFAULT false,
  "inspection_report" jsonb,
  "ownership_history" jsonb,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "cars_status_idx" ON "cars" ("status");
CREATE INDEX IF NOT EXISTS "cars_brand_model_idx" ON "cars" ("brand", "model");
CREATE INDEX IF NOT EXISTS "cars_city_idx" ON "cars" ("city");
CREATE INDEX IF NOT EXISTS "cars_price_idx" ON "cars" ("price");

CREATE TABLE IF NOT EXISTS "favorites" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL,
  "car_id" integer NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "favorites_user_car_unique" ON "favorites" ("user_id", "car_id");

CREATE TABLE IF NOT EXISTS "test_drives" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL,
  "car_id" integer NOT NULL,
  "scheduled_date" text NOT NULL,
  "scheduled_time" text NOT NULL,
  "status" text NOT NULL DEFAULT 'pending',
  "address" text NOT NULL,
  "notes" text,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "test_drives_user_idx" ON "test_drives" ("user_id");

CREATE TABLE IF NOT EXISTS "sell_listings" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL,
  "car_id" integer,
  "status" text NOT NULL DEFAULT 'draft',
  "brand" text NOT NULL,
  "model" text NOT NULL,
  "year" integer NOT NULL,
  "km_driven" integer NOT NULL,
  "fuel_type" text NOT NULL,
  "transmission" text NOT NULL,
  "city" text NOT NULL,
  "registration_number" text,
  "asking_price" real NOT NULL,
  "offered_price" real,
  "description" text,
  "images" text[] DEFAULT '{}',
  "inspection_date" text,
  "pickup_date" text,
  "preferred_pickup_date" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "sell_listings_user_idx" ON "sell_listings" ("user_id");
CREATE INDEX IF NOT EXISTS "sell_listings_status_idx" ON "sell_listings" ("status");

CREATE TABLE IF NOT EXISTS "testimonials" (
  "id" serial PRIMARY KEY,
  "customer_name" text NOT NULL,
  "avatar_url" text,
  "city" text NOT NULL,
  "rating" real NOT NULL,
  "review" text NOT NULL,
  "car_purchased" text NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "inspections" (
  "id" serial PRIMARY KEY,
  "car_id" integer NOT NULL,
  "inspector_id" integer,
  "scheduled_date" text NOT NULL,
  "status" text NOT NULL DEFAULT 'scheduled',
  "address" text NOT NULL,
  "report" jsonb,
  "overall_score" real,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "inspections_status_idx" ON "inspections" ("status");

CREATE TABLE IF NOT EXISTS "platform_settings" (
  "id" serial PRIMARY KEY,
  "key" text NOT NULL UNIQUE,
  "value" text NOT NULL,
  "label" text NOT NULL,
  "description" text,
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "audit_log" (
  "id" serial PRIMARY KEY,
  "admin_id" integer NOT NULL,
  "action" text NOT NULL,
  "resource" text NOT NULL,
  "resource_id" text,
  "before" jsonb,
  "after" jsonb,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "audit_log_admin_idx" ON "audit_log" ("admin_id");
CREATE INDEX IF NOT EXISTS "audit_log_created_idx" ON "audit_log" ("created_at" DESC);

CREATE TABLE IF NOT EXISTS "kyc_profiles" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL UNIQUE,
  "pan_status" text NOT NULL DEFAULT 'pending',
  "pan_number" text,
  "pan_name" text,
  "aadhaar_status" text NOT NULL DEFAULT 'pending',
  "aadhaar_last4" text,
  "aadhaar_name" text,
  "dl_status" text NOT NULL DEFAULT 'pending',
  "dl_number" text,
  "provider" text NOT NULL DEFAULT 'stub',
  "provider_data" jsonb,
  "verified_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "payments" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL,
  "purpose" text NOT NULL,
  "car_id" integer,
  "test_drive_id" integer,
  "sell_listing_id" integer,
  "amount" real NOT NULL,
  "currency" text NOT NULL DEFAULT 'INR',
  "status" text NOT NULL DEFAULT 'created',
  "provider" text NOT NULL DEFAULT 'cashfree',
  "provider_order_id" text UNIQUE,
  "provider_payment_id" text,
  "provider_signature" text,
  "payment_session_id" text,
  "failure_reason" text,
  "metadata" jsonb,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "payments_user_idx" ON "payments" ("user_id");
CREATE INDEX IF NOT EXISTS "payments_status_idx" ON "payments" ("status");

CREATE TABLE IF NOT EXISTS "financing_applications" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL,
  "car_id" integer NOT NULL,
  "car_price" real NOT NULL,
  "down_payment" real NOT NULL,
  "loan_amount" real NOT NULL,
  "tenure_months" integer NOT NULL,
  "monthly_income" real NOT NULL,
  "employment_type" text NOT NULL,
  "status" text NOT NULL DEFAULT 'submitted',
  "partner_bank" text,
  "partner_application_id" text,
  "approved_amount" real,
  "approved_rate" real,
  "rejection_reason" text,
  "partner_data" jsonb,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "financing_user_idx" ON "financing_applications" ("user_id");
CREATE INDEX IF NOT EXISTS "financing_status_idx" ON "financing_applications" ("status");

CREATE TABLE IF NOT EXISTS "vehicle_lookups" (
  "id" serial PRIMARY KEY,
  "registration_number" text NOT NULL,
  "lookup_type" text NOT NULL,
  "provider" text NOT NULL DEFAULT 'stub',
  "data" jsonb NOT NULL,
  "fetched_at" timestamptz NOT NULL DEFAULT now(),
  "requested_by" integer
);
CREATE INDEX IF NOT EXISTS "vehicle_lookups_reg_type_idx" ON "vehicle_lookups" ("registration_number", "lookup_type");
