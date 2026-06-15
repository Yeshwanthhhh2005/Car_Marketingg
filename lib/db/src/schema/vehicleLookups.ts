import { pgTable, serial, text, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

// Caches Vahan / RC / e-challan lookups. Vendor calls cost money per request,
// so we serve repeated lookups from cache (TTL enforced in app layer).
export const vehicleLookupsTable = pgTable("vehicle_lookups", {
  id: serial("id").primaryKey(),
  registrationNumber: text("registration_number").notNull(),
  // rc | echallan
  lookupType: text("lookup_type").notNull(),
  provider: text("provider").notNull().default("stub"),
  data: jsonb("data").notNull(),
  fetchedAt: timestamp("fetched_at", { withTimezone: true }).notNull().defaultNow(),
  requestedBy: integer("requested_by"),
});

export const insertVehicleLookupSchema = createInsertSchema(vehicleLookupsTable).omit({ id: true, fetchedAt: true });
export type InsertVehicleLookup = z.infer<typeof insertVehicleLookupSchema>;
export type VehicleLookup = typeof vehicleLookupsTable.$inferSelect;
