// KYC provider interface — sized to fit Digio, Hyperverge, Surepass-KYC
// or any other Indian KYC vendor.

export interface PanVerifyResult {
  verified: boolean;
  pan: string;
  name: string | null;
  panType: "individual" | "company" | "huf" | "trust" | "unknown";
  raw: unknown;
}

export interface AadhaarOtpInitResult {
  // Vendor-specific reference id used to verify the OTP later.
  referenceId: string;
  raw: unknown;
}

export interface AadhaarVerifyResult {
  verified: boolean;
  aadhaarLast4: string;
  name: string | null;
  dob: string | null;
  gender: string | null;
  address: string | null;
  raw: unknown;
}

export interface DlVerifyResult {
  verified: boolean;
  dlNumber: string;
  name: string | null;
  dob: string | null;
  expiry: string | null;
  raw: unknown;
}

export interface KycProvider {
  name: string;
  verifyPan(pan: string): Promise<PanVerifyResult>;
  initAadhaarOtp(aadhaar: string): Promise<AadhaarOtpInitResult>;
  verifyAadhaarOtp(referenceId: string, otp: string): Promise<AadhaarVerifyResult>;
  verifyDl(dlNumber: string, dob: string): Promise<DlVerifyResult>;
}
