import { pgTable, text, serial, timestamp, boolean, integer, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const carsTable = pgTable("cars", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id"),
  title: text("title").notNull(),
  brand: text("brand").notNull(),
  model: text("model").notNull(),
  year: integer("year").notNull(),
  price: real("price").notNull(),
  kmDriven: integer("km_driven").notNull(),
  fuelType: text("fuel_type").notNull(),
  transmission: text("transmission").notNull(),
  bodyType: text("body_type").notNull().default("sedan"),
  city: text("city").notNull(),
  color: text("color"),
  engineCC: integer("engine_cc"),
  maxPower: text("max_power"),
  maxTorque: text("max_torque"),
  mileage: text("mileage"),
  seatingCapacity: integer("seating_capacity"),
  registrationYear: integer("registration_year"),
  insuranceValid: boolean("insurance_valid").default(true),
  insuranceExpiry: text("insurance_expiry"),
  previousOwners: integer("previous_owners").default(1),
  ownership: integer("ownership").notNull().default(1),
  description: text("description"),
  images: text("images").array().notNull().default([]),
  features: text("features").array().default([]),
  inspectionScore: real("inspection_score").default(0),
  isCertified: boolean("is_certified").notNull().default(false),
  emiStartsAt: real("emi_starts_at").default(0),
  status: text("status").notNull().default("available"),
  isFeatured: boolean("is_featured").default(false),
  inspectionReport: jsonb("inspection_report"),
  ownershipHistory: jsonb("ownership_history"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertCarSchema = createInsertSchema(carsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCar = z.infer<typeof insertCarSchema>;
export type Car = typeof carsTable.$inferSelect;
