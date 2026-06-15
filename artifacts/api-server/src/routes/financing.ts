import { Hono } from "hono";
import { eq, desc, and } from "drizzle-orm";
import { z } from "zod/v4";
import {
  CalculateEmiBody,
} from "@workspace/api-zod";
import {
  db,
  carsTable,
  usersTable,
  kycProfilesTable,
  financingApplicationsTable,
} from "@workspace/db";
import { requireAuth, type AuthVariables } from "../middlewares/auth";
import { getLendingProvider } from "../providers/lending";
import { logger } from "../lib/logger";

const router = new Hono<{ Variables: AuthVariables }>();

const FINANCING_OFFERS = [
  { id: 1, bankName: "HDFC Bank", interestRate: 8.5, maxTenure: 84, maxLoanAmount: 5000000, processingFee: 3500, features: ["Quick approval", "Zero prepayment charges", "Flexible EMI"] },
  { id: 2, bankName: "ICICI Bank", interestRate: 8.9, maxTenure: 72, maxLoanAmount: 4000000, processingFee: 2999, features: ["Digital process", "Same day disbursal", "Insurance bundled"] },
  { id: 3, bankName: "Axis Bank", interestRate: 9.2, maxTenure: 60, maxLoanAmount: 3500000, processingFee: 1999, features: ["Low documentation", "Doorstep service", "Top-up loans available"] },
  { id: 4, bankName: "SBI", interestRate: 8.0, maxTenure: 84, maxLoanAmount: 6000000, processingFee: 0, features: ["Lowest rates", "No hidden charges", "Up to 100% financing"] },
];

router.post("/financing/emi-calculate", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = CalculateEmiBody.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.message }, 400);
  }

  const { carPrice, downPayment, tenure, interestRate } = parsed.data;
  const loanAmount = carPrice - downPayment;
  const monthlyRate = interestRate / 12 / 100;
  const monthlyEmi = Math.round(
    (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, tenure)) /
      (Math.pow(1 + monthlyRate, tenure) - 1),
  );
  const totalAmount = monthlyEmi * tenure + downPayment;
  const totalInterest = totalAmount - carPrice;

  const schedule = [];
  let balance = loanAmount;
  for (let month = 1; month <= Math.min(tenure, 12); month++) {
    const interest = Math.round(balance * monthlyRate);
    const principal = monthlyEmi - interest;
    balance = Math.max(0, balance - principal);
    schedule.push({ month, emi: monthlyEmi, principal, interest, balance });
  }

  return c.json({ monthlyEmi, totalAmount, totalInterest, loanAmount, tenure, interestRate, schedule });
});

router.get("/financing/offers", (c) => c.json(FINANCING_OFFERS));

const ApplySchema = z.object({
  carId: z.number().int().positive(),
  downPayment: z.number().min(0),
  tenureMonths: z.number().int().min(12).max(96),
  monthlyIncome: z.number().positive(),
  employmentType: z.enum(["salaried", "self_employed", "business_owner", "other"]),
});

router.post("/financing/apply", requireAuth, async (c) => {
  const userId = c.get("userId");
  const parsed = ApplySchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: parsed.error.message }, 400);

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) return c.json({ error: "User not found" }, 404);
  if (!user.phone) return c.json({ error: "Phone number required" }, 400);

  const [car] = await db.select().from(carsTable).where(eq(carsTable.id, parsed.data.carId)).limit(1);
  if (!car) return c.json({ error: "Car not found" }, 404);
  if (parsed.data.downPayment >= car.price) return c.json({ error: "Down payment cannot exceed car price" }, 400);

  // Gate on PAN-verified KYC — banks require this for any loan submission.
  const [kyc] = await db.select().from(kycProfilesTable).where(eq(kycProfilesTable.userId, userId)).limit(1);
  if (!kyc || kyc.panStatus !== "verified") {
    return c.json({ error: "PAN verification required before submitting a loan application", code: "kyc_required" }, 412);
  }

  const loanAmount = car.price - parsed.data.downPayment;

  const [appRow] = await db
    .insert(financingApplicationsTable)
    .values({
      userId,
      carId: car.id,
      carPrice: car.price,
      downPayment: parsed.data.downPayment,
      loanAmount,
      tenureMonths: parsed.data.tenureMonths,
      monthlyIncome: parsed.data.monthlyIncome,
      employmentType: parsed.data.employmentType,
      status: "submitted",
    })
    .returning();

  const provider = getLendingProvider();
  try {
    const result = await provider.submitApplication({
      applicationId: appRow.id,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        panName: kyc.panName,
        panNumber: kyc.panNumber,
      },
      car: { id: car.id, title: car.title, price: car.price },
      loanAmount,
      tenureMonths: parsed.data.tenureMonths,
      monthlyIncome: parsed.data.monthlyIncome,
      employmentType: parsed.data.employmentType,
    });

    await db
      .update(financingApplicationsTable)
      .set({
        status: result.status,
        partnerBank: result.partnerBank,
        partnerApplicationId: result.partnerApplicationId,
        approvedAmount: result.approvedAmount,
        approvedRate: result.approvedRate,
        rejectionReason: result.rejectionReason,
        partnerData: result.raw as any,
      })
      .where(eq(financingApplicationsTable.id, appRow.id));

    return c.json({
      applicationId: appRow.id,
      status: result.status,
      partnerBank: result.partnerBank,
      approvedAmount: result.approvedAmount,
      approvedRate: result.approvedRate,
      rejectionReason: result.rejectionReason,
    });
  } catch (err) {
    logger.error({ err }, "Lending application failed");
    return c.json({ error: (err as Error).message }, 502);
  }
});

router.get("/financing/applications", requireAuth, async (c) => {
  const userId = c.get("userId");
  const rows = await db
    .select()
    .from(financingApplicationsTable)
    .where(eq(financingApplicationsTable.userId, userId))
    .orderBy(desc(financingApplicationsTable.createdAt));
  return c.json(rows);
});

router.get("/financing/applications/:id", requireAuth, async (c) => {
  const userId = c.get("userId");
  const id = Number(c.req.param("id"));
  if (Number.isNaN(id)) return c.json({ error: "Invalid id" }, 400);
  const [row] = await db
    .select()
    .from(financingApplicationsTable)
    .where(and(eq(financingApplicationsTable.id, id), eq(financingApplicationsTable.userId, userId)))
    .limit(1);
  if (!row) return c.json({ error: "Not found" }, 404);
  return c.json(row);
});

export default router;
