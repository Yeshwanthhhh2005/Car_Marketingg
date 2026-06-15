import { pgTable, serial, integer, text, real, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

// Tracks every payment intent created with the gateway (Cashfree).
// We never trust the client — webhook payloads update status authoritatively.
export const paymentsTable = pgTable("payments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  // What the payment is for: token_booking | full_payment | inspection_fee | financing_processing
  purpose: text("purpose").notNull(),
  // Optional links to related entities
  carId: integer("car_id"),
  testDriveId: integer("test_drive_id"),
  sellListingId: integer("sell_listing_id"),
  amount: real("amount").notNull(),
  currency: text("currency").notNull().default("INR"),
  // created | pending | success | failed | refunded
  status: text("status").notNull().default("created"),
  provider: text("provider").notNull().default("cashfree"),
  providerOrderId: text("provider_order_id").unique(),
  providerPaymentId: text("provider_payment_id"),
  providerSignature: text("provider_signature"),
  paymentSessionId: text("payment_session_id"),
  failureReason: text("failure_reason"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPaymentSchema = createInsertSchema(paymentsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof paymentsTable.$inferSelect;
