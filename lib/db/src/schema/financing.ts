import { pgTable, serial, integer, text, real, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

// Loan applications submitted by buyers. We forward to a partner bank/NBFC
// (handled by the financing provider adapter) and track lifecycle here.
export const financingApplicationsTable = pgTable("financing_applications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  carId: integer("car_id").notNull(),
  carPrice: real("car_price").notNull(),
  downPayment: real("down_payment").notNull(),
  loanAmount: real("loan_amount").notNull(),
  tenureMonths: integer("tenure_months").notNull(),
  monthlyIncome: real("monthly_income").notNull(),
  employmentType: text("employment_type").notNull(),
  // submitted | under_review | approved | rejected | disbursed | cancelled
  status: text("status").notNull().default("submitted"),
  partnerBank: text("partner_bank"),
  partnerApplicationId: text("partner_application_id"),
  approvedAmount: real("approved_amount"),
  approvedRate: real("approved_rate"),
  rejectionReason: text("rejection_reason"),
  partnerData: jsonb("partner_data"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertFinancingApplicationSchema = createInsertSchema(financingApplicationsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertFinancingApplication = z.infer<typeof insertFinancingApplicationSchema>;
export type FinancingApplication = typeof financingApplicationsTable.$inferSelect;
