import { pgTable, serial, integer, text, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const sellListingsTable = pgTable("sell_listings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  carId: integer("car_id"),
  status: text("status").notNull().default("draft"),
  brand: text("brand").notNull(),
  model: text("model").notNull(),
  year: integer("year").notNull(),
  kmDriven: integer("km_driven").notNull(),
  fuelType: text("fuel_type").notNull(),
  transmission: text("transmission").notNull(),
  city: text("city").notNull(),
  registrationNumber: text("registration_number"),
  askingPrice: real("asking_price").notNull(),
  offeredPrice: real("offered_price"),
  description: text("description"),
  images: text("images").array().default([]),
  inspectionDate: text("inspection_date"),
  pickupDate: text("pickup_date"),
  preferredPickupDate: text("preferred_pickup_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSellListingSchema = createInsertSchema(sellListingsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSellListing = z.infer<typeof insertSellListingSchema>;
export type SellListing = typeof sellListingsTable.$inferSelect;
