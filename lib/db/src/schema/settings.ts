import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const platformSettingsTable = pgTable("platform_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  label: text("label").notNull(),
  description: text("description"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPlatformSettingSchema = createInsertSchema(platformSettingsTable).omit({ id: true, updatedAt: true });
export type InsertPlatformSetting = z.infer<typeof insertPlatformSettingSchema>;
export type PlatformSetting = typeof platformSettingsTable.$inferSelect;

export const DEFAULT_SETTINGS: Array<{ key: string; value: string; label: string; description: string }> = [
  { key: "inspection_fee", value: "2500", label: "Inspection Fee", description: "Base fee charged for car inspections (₹)" },
  { key: "platform_commission", value: "2.5", label: "Platform Commission", description: "Commission percentage on each successful sale" },
  { key: "certification_threshold", value: "80", label: "Certification Threshold", description: "Minimum inspection score for AutoPrime Certified badge" },
  { key: "max_emi_tenure", value: "84", label: "Max EMI Tenure", description: "Maximum loan tenure in months" },
  { key: "test_drive_advance_days", value: "7", label: "Test Drive Advance Booking", description: "How many days in advance test drives can be booked" },
];
