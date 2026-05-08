import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const testDrivesTable = pgTable("test_drives", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  carId: integer("car_id").notNull(),
  scheduledDate: text("scheduled_date").notNull(),
  scheduledTime: text("scheduled_time").notNull(),
  status: text("status").notNull().default("pending"),
  address: text("address").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertTestDriveSchema = createInsertSchema(testDrivesTable).omit({ id: true, createdAt: true });
export type InsertTestDrive = z.infer<typeof insertTestDriveSchema>;
export type TestDrive = typeof testDrivesTable.$inferSelect;
