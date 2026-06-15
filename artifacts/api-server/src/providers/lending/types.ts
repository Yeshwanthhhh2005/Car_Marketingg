// Lending partner interface. Real implementations forward applications to
// a bank or NBFC API (e.g. HDFC, IDFC, Lendingkart). The stub mimics a
// realistic response shape so the buyer flow is testable end-to-end.

export interface LoanApplicationInput {
  applicationId: number; // our internal id
  user: {
    id: number;
    name: string;
    email: string | null;
    phone: string;
    panName?: string | null;
    panNumber?: string | null;
  };
  car: {
    id: number;
    title: string;
    price: number;
  };
  loanAmount: number;
  tenureMonths: number;
  monthlyIncome: number;
  employmentType: "salaried" | "self_employed" | "business_owner" | "other";
}

export interface LoanApplicationResult {
  // submitted | under_review | approved | rejected
  status: "submitted" | "under_review" | "approved" | "rejected";
  partnerBank: string;
  partnerApplicationId: string;
  approvedAmount: number | null;
  approvedRate: number | null;
  rejectionReason: string | null;
  raw: unknown;
}

export interface LendingProvider {
  name: string;
  submitApplication(input: LoanApplicationInput): Promise<LoanApplicationResult>;
  // For real bank APIs: poll status. Stub returns the in-memory state.
  fetchStatus(partnerApplicationId: string): Promise<LoanApplicationResult>;
}
