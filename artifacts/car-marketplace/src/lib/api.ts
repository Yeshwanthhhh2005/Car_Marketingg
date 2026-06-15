// Thin fetch wrapper for endpoints not yet covered by codegen.
// Once openapi.yaml is updated and `pnpm --filter @workspace/api-spec run
// codegen` regenerates hooks, prefer the typed React Query hooks instead.

function readCookie(name: string): string | null {
  const m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : null;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  // Bearer fallback for installs still using localStorage.
  const token = localStorage.getItem("auth_token");
  if (token) headers.Authorization = `Bearer ${token}`;

  // CSRF: server requires the cookie value echoed in this header on
  // mutating requests when auth is via cookie.
  if (method !== "GET") {
    const csrf = readCookie("ap_csrf");
    if (csrf) headers["x-csrf-token"] = csrf;
  }

  const res = await fetch(path, {
    method,
    headers,
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data: any = null;
  const text = await res.text();
  if (text) {
    try { data = JSON.parse(text); } catch { data = text; }
  }
  if (!res.ok) {
    const msg = (data && typeof data === "object" && data.error) || res.statusText;
    throw new Error(msg);
  }
  return data as T;
}

export const api = {
  get: <T,>(path: string) => request<T>("GET", path),
  post: <T,>(path: string, body?: unknown) => request<T>("POST", path, body),
  patch: <T,>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  del: <T,>(path: string) => request<T>("DELETE", path),
};

// ── Typed wrappers for new endpoints ─────────────────────────────────────

export interface RcLookup {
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
}

export const vahanApi = {
  rcLookup: (registrationNumber: string) =>
    api.post<{ cached: boolean; data: RcLookup; fetchedAt: string }>("/api/vahan/rc-lookup", { registrationNumber }),
  echallan: (registrationNumber: string) =>
    api.post<{
      cached: boolean;
      data: {
        registrationNumber: string;
        challans: Array<{
          challanNumber: string;
          date: string;
          amount: number;
          status: string;
          offence: string;
          location: string | null;
        }>;
        totalPending: number;
      };
      fetchedAt: string;
    }>("/api/vahan/echallan", { registrationNumber }),
};

export interface KycProfile {
  panStatus: string;
  panNumber: string | null;
  panName: string | null;
  aadhaarStatus: string;
  aadhaarLast4: string | null;
  aadhaarName: string | null;
  dlStatus: string;
  dlNumber: string | null;
  verifiedAt: string | null;
  provider: string;
}

export const kycApi = {
  me: () => api.get<KycProfile>("/api/kyc/me"),
  verifyPan: (pan: string) =>
    api.post<{ verified: boolean; name: string | null; panType: string }>("/api/kyc/pan/verify", { pan }),
  initAadhaar: (aadhaar: string) =>
    api.post<{ referenceId: string }>("/api/kyc/aadhaar/init", { aadhaar }),
  verifyAadhaar: (referenceId: string, otp: string) =>
    api.post<{ verified: boolean; name: string | null }>("/api/kyc/aadhaar/verify", { referenceId, otp }),
  verifyDl: (dlNumber: string, dob: string) =>
    api.post<{ verified: boolean; name: string | null; expiry: string | null }>("/api/kyc/dl/verify", { dlNumber, dob }),
};

export interface PaymentOrder {
  paymentId: number;
  providerOrderId: string;
  paymentSessionId: string;
  provider: string;
  amount: number;
}

export const paymentsApi = {
  createOrder: (input: {
    amount: number;
    purpose: "token_booking" | "full_payment" | "inspection_fee" | "financing_processing";
    carId?: number;
    testDriveId?: number;
    sellListingId?: number;
    returnUrl: string;
  }) => api.post<PaymentOrder>("/api/payments/create-order", input),
  status: (id: number) => api.get<{ status: string; amount: number }>(`/api/payments/${id}`),
};

export const financingApi = {
  apply: (input: {
    carId: number;
    downPayment: number;
    tenureMonths: number;
    monthlyIncome: number;
    employmentType: "salaried" | "self_employed" | "business_owner" | "other";
  }) =>
    api.post<{
      applicationId: number;
      status: string;
      partnerBank: string;
      approvedAmount: number | null;
      approvedRate: number | null;
      rejectionReason: string | null;
    }>("/api/financing/apply", input),
  myApplications: () => api.get<unknown[]>("/api/financing/applications"),
};
