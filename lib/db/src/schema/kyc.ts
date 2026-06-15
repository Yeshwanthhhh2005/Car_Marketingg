import { pgTable, serial, integer, text, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

// One KYC profile per user. Stores verification status for each document type.
// Raw provider responses go in `providerData` (JSONB) for audit / re-checks.
export const kycProfilesTable = pgTable("kyc_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(),
  // pending | verified | rejected
  panStatus: text("pan_status").notNull().default("pending"),
  panNumber: text("pan_number"),
  panName: text("pan_name"),
  aadhaarStatus: text("aadhaar_status").notNull().default("pending"),
  aadhaarLast4: text("aadhaar_last4"),
  aadhaarName: text("aadhaar_name"),
  // For driving licence (used for test drives)
  dlStatus: text("dl_status").notNull().default("pending"),
  dlNumber: text("dl_number"),
  // Provider used (stub | digio | hyperverge | surepass)
  provider: text("provider").notNull().default("stub"),
  providerData: jsonb("provider_data"),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertKycProfileSchema = createInsertSchema(kycProfilesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertKycProfile = z.infer<typeof insertKycProfileSchema>;
export type KycProfile = typeof kycProfilesTable.$inferSelect;
