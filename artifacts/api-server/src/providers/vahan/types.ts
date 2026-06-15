// Provider interface for Vahan / RC / e-challan lookups.
// All adapters (Surepass, Setu, Karza, stub) must conform.

export interface RcLookupResult {
  registrationNumber: string;
  ownerName: string | null;
  brand: string | null;
  model: string | null;
  variant: string | null;
  year: number | null;
  fuelType: string | null;
  bodyType: string | null;
  engineNumber: string | null;
  chassisNumber: string | null;
  registeredAt: string | null;
  rtoCode: string | null;
  rtoName: string | null;
  insuranceValid: boolean | null;
  insuranceExpiry: string | null;
  pucExpiry: string | null;
  raw: unknown;
}

export interface EChallan {
  challanNumber: string;
  date: string;
  amount: number;
  status: "pending" | "paid" | "disposed";
  offence: string;
  location: string | null;
}

export interface EChallanResult {
  registrationNumber: string;
  challans: EChallan[];
  totalPending: number;
  raw: unknown;
}

export interface VahanProvider {
  name: string;
  lookupRc(registrationNumber: string): Promise<RcLookupResult>;
  lookupEChallan(registrationNumber: string): Promise<EChallanResult>;
}
