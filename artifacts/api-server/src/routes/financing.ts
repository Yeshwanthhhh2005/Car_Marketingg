import { Router, type IRouter } from "express";
import { CalculateEmiBody } from "@workspace/api-zod";

const router: IRouter = Router();

const FINANCING_OFFERS = [
  { id: 1, bankName: "HDFC Bank", interestRate: 8.5, maxTenure: 84, maxLoanAmount: 5000000, processingFee: 3500, features: ["Quick approval", "Zero prepayment charges", "Flexible EMI"] },
  { id: 2, bankName: "ICICI Bank", interestRate: 8.9, maxTenure: 72, maxLoanAmount: 4000000, processingFee: 2999, features: ["Digital process", "Same day disbursal", "Insurance bundled"] },
  { id: 3, bankName: "Axis Bank", interestRate: 9.2, maxTenure: 60, maxLoanAmount: 3500000, processingFee: 1999, features: ["Low documentation", "Doorstep service", "Top-up loans available"] },
  { id: 4, bankName: "SBI", interestRate: 8.0, maxTenure: 84, maxLoanAmount: 6000000, processingFee: 0, features: ["Lowest rates", "No hidden charges", "Up to 100% financing"] },
];

router.post("/financing/emi-calculate", async (req, res): Promise<void> => {
  const parsed = CalculateEmiBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { carPrice, downPayment, tenure, interestRate } = parsed.data;
  const loanAmount = carPrice - downPayment;
  const monthlyRate = interestRate / 12 / 100;
  const monthlyEmi = Math.round(loanAmount * monthlyRate * Math.pow(1 + monthlyRate, tenure) / (Math.pow(1 + monthlyRate, tenure) - 1));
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

  res.json({ monthlyEmi, totalAmount, totalInterest, loanAmount, tenure, interestRate, schedule });
});

router.get("/financing/offers", async (_req, res): Promise<void> => {
  res.json(FINANCING_OFFERS);
});

export default router;
