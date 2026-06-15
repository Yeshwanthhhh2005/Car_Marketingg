// Thin fetch wrapper for the admin panel. All admin-* routes go through here.

function readCookie(name: string): string | null {
  const m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : null;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const token = localStorage.getItem("admin_token");
  if (token) headers.Authorization = `Bearer ${token}`;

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
  get: <T = unknown,>(path: string) => request<T>("GET", path),
  post: <T = unknown,>(path: string, body?: unknown) => request<T>("POST", path, body),
  patch: <T = unknown,>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  del: <T = unknown,>(path: string) => request<T>("DELETE", path),
};

// ── Domain types ─────────────────────────────────────────────────────────────

export interface AdminStats {
  totalUsers: number;
  totalCars: number;
  activeCarsCount: number;
  pendingCarsCount: number;
  soldCarsCount: number;
  totalRevenue: number;
  pendingApprovals: number;
  carsListedToday: number;
  soldThisMonth: number;
  revenueThisMonth: number;
  revenueByMonth: Array<{ month: string; revenue: number; carsold: number }>;
  carsByBrand: Array<{ brand: string; count: number }>;
  carsByStatus: Array<{ status: string; count: number }>;
  fuelDistribution: Array<{ fuelType: string; count: number }>;
  pendingInspections: number;
  pendingSellListings: number;
  pendingFinancing: number;
  activeTestDrives: number;
  paymentsThisMonth: number;
  paymentsVolumeThisMonth: number;
  paymentsFailedToday: number;
  paymentsByStatus: Array<{ status: string; count: number }>;
  kycVerifiedCount: number;
}

export interface AdminCar {
  id: number;
  title: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  kmDriven: number;
  fuelType: string;
  transmission: string;
  bodyType: string;
  city: string;
  images: string[];
  inspectionScore: number;
  isCertified: boolean;
  emiStartsAt: number;
  ownership: number;
  status: string;
  isFavorited: boolean;
  createdAt?: string;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  role: string;
  avatarUrl: string | null;
  isVerified: boolean;
  createdAt: string | null;
}

export interface PaymentRow {
  id: number;
  userId: number;
  userName: string | null;
  userPhone: string | null;
  purpose: string;
  amount: number;
  currency: string;
  status: string;
  provider: string;
  providerOrderId: string | null;
  providerPaymentId: string | null;
  paymentSessionId: string | null;
  failureReason: string | null;
  carId: number | null;
  testDriveId: number | null;
  sellListingId: number | null;
  metadata: any;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface KycRow {
  id: number;
  userId: number;
  userName: string | null;
  userPhone: string | null;
  userEmail: string | null;
  panStatus: string;
  panName: string | null;
  panNumber: string | null;
  aadhaarStatus: string;
  aadhaarLast4: string | null;
  aadhaarName: string | null;
  dlStatus: string;
  provider: string;
  verifiedAt: string | null;
  updatedAt: string | null;
}

export interface FinancingApp {
  id: number;
  userId: number;
  userName: string | null;
  userPhone: string | null;
  carId: number;
  carTitle: string | null;
  carPrice: number;
  downPayment: number;
  loanAmount: number;
  tenureMonths: number;
  monthlyIncome: number;
  employmentType: string;
  status: string;
  partnerBank: string | null;
  partnerApplicationId: string | null;
  approvedAmount: number | null;
  approvedRate: number | null;
  rejectionReason: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface TestDriveRow {
  id: number;
  userId: number;
  userName: string | null;
  userPhone: string | null;
  carId: number;
  car?: AdminCar;
  scheduledDate: string;
  scheduledTime: string;
  status: string;
  address: string;
  notes: string | null;
  createdAt: string | null;
}

export interface VehicleLookupRow {
  id: number;
  registrationNumber: string;
  lookupType: string;
  provider: string;
  requestedBy: number | null;
  fetchedAt: string;
}

export interface AuditLogRow {
  id: number;
  adminId: number;
  adminName: string | null;
  adminEmail: string | null;
  action: string;
  resource: string;
  resourceId: string | null;
  before: any;
  after: any;
  createdAt: string;
}

export interface ProvidersStatus {
  payments: { active: string; env: string; cashfreeAppId: string | null; webhookSecret: string | null };
  vahan: { active: string; surepassApiKey: string | null };
  kyc: { active: string; choice: string };
  lending: { active: string; choice: string };
  valuation: { active: string };
  sms: { msg91AuthKey: string | null; msg91TemplateId: string | null };
  email: { resendApiKey: string | null; from: string | null };
  storage: { cloudinaryCloud: string | null };
  cache: { redisUrl: string | null };
  nodeEnv: string;
}

// ── Typed wrappers ───────────────────────────────────────────────────────────

export const adminApi = {
  stats: () => api.get<AdminStats>("/api/admin/stats"),

  cars: {
    list: (params: { page?: number; limit?: number; status?: string; q?: string } = {}) => {
      const q = new URLSearchParams();
      for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") q.set(k, String(v));
      return api.get<{ cars: AdminCar[]; total: number; page: number; totalPages: number }>(
        `/api/admin/cars?${q.toString()}`,
      );
    },
    update: (id: number, body: Partial<{ status: string; isFeatured: boolean; isCertified: boolean; inspectionScore: number }>) =>
      api.patch<AdminCar>(`/api/admin/cars/${id}`, body),
    remove: (id: number) => api.del<{ message: string }>(`/api/admin/cars/${id}`),
  },

  users: {
    list: (params: { page?: number; limit?: number; role?: string; q?: string } = {}) => {
      const q = new URLSearchParams();
      for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") q.set(k, String(v));
      return api.get<{ users: AdminUser[]; total: number; page: number; totalPages: number }>(
        `/api/admin/users?${q.toString()}`,
      );
    },
    get: (id: number) =>
      api.get<{
        user: AdminUser;
        listings: AdminCar[];
        testDrives: any[];
        payments: PaymentRow[];
        financingApplications: FinancingApp[];
        kyc: KycRow | null;
      }>(`/api/admin/users/${id}`),
    update: (id: number, body: Partial<{ role: string; isVerified: boolean; avatarUrl: string }>) =>
      api.patch<AdminUser>(`/api/admin/users/${id}`, body),
  },

  sellListings: {
    list: (params: { page?: number; limit?: number; status?: string } = {}) => {
      const q = new URLSearchParams();
      for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") q.set(k, String(v));
      return api.get<{ listings: any[]; total: number; page: number; totalPages: number }>(
        `/api/admin/sell-listings?${q.toString()}`,
      );
    },
    update: (id: number, body: Partial<{ status: string; offeredPrice: number; inspectionDate: string; pickupDate: string }>) =>
      api.patch(`/api/admin/sell-listings/${id}`, body),
  },

  inspections: {
    list: (status?: string) => api.get<any[]>(`/api/admin/inspections${status ? `?status=${status}` : ""}`),
    create: (body: { carId: number; scheduledDate: string; address: string; inspectorId?: number }) =>
      api.post(`/api/admin/inspections`, body),
    update: (id: number, body: Partial<{ status: string; inspectorId: number; scheduledDate: string; address: string }>) =>
      api.patch(`/api/admin/inspections/${id}`, body),
  },

  testDrives: {
    list: (status?: string) => api.get<TestDriveRow[]>(`/api/admin/test-drives${status ? `?status=${status}` : ""}`),
    update: (id: number, body: Partial<{ status: string; scheduledDate: string; scheduledTime: string; address: string }>) =>
      api.patch<TestDriveRow>(`/api/admin/test-drives/${id}`, body),
  },

  payments: {
    list: (params: { page?: number; limit?: number; status?: string; purpose?: string } = {}) => {
      const q = new URLSearchParams();
      for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") q.set(k, String(v));
      return api.get<{
        payments: PaymentRow[];
        total: number;
        page: number;
        totalPages: number;
        summary: Array<{ status: string; count: number; volume: number }>;
      }>(`/api/admin/payments?${q.toString()}`);
    },
    get: (id: number) => api.get<PaymentRow & { user: AdminUser | null }>(`/api/admin/payments/${id}`),
    markRefunded: (id: number, reason?: string) =>
      api.post<PaymentRow>(`/api/admin/payments/${id}/mark-refunded`, { reason }),
  },

  kyc: {
    list: (params: { page?: number; limit?: number; status?: string } = {}) => {
      const q = new URLSearchParams();
      for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") q.set(k, String(v));
      return api.get<{
        profiles: KycRow[];
        total: number;
        page: number;
        totalPages: number;
        summary: Array<{ panStatus: string; count: number }>;
      }>(`/api/admin/kyc?${q.toString()}`);
    },
    reset: (userId: number) => api.post(`/api/admin/kyc/${userId}/reset`),
  },

  financing: {
    list: (params: { page?: number; limit?: number; status?: string } = {}) => {
      const q = new URLSearchParams();
      for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") q.set(k, String(v));
      return api.get<{
        applications: FinancingApp[];
        total: number;
        page: number;
        totalPages: number;
        summary: Array<{ status: string; count: number }>;
      }>(`/api/admin/financing?${q.toString()}`);
    },
    update: (id: number, body: Partial<{ status: string; approvedAmount: number; approvedRate: number; rejectionReason: string; partnerBank: string; partnerApplicationId: string }>) =>
      api.patch<FinancingApp>(`/api/admin/financing/${id}`, body),
  },

  vehicleLookups: {
    list: (params: { page?: number; limit?: number; type?: string } = {}) => {
      const q = new URLSearchParams();
      for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") q.set(k, String(v));
      return api.get<{
        lookups: VehicleLookupRow[];
        total: number;
        page: number;
        totalPages: number;
        summary: Array<{ lookupType: string; provider: string; count: number; last7d: number; last24h: number }>;
      }>(`/api/admin/vehicle-lookups?${q.toString()}`);
    },
    get: (id: number) => api.get<any>(`/api/admin/vehicle-lookups/${id}`),
  },

  audit: {
    list: (params: { page?: number; limit?: number; resource?: string; action?: string } = {}) => {
      const q = new URLSearchParams();
      for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") q.set(k, String(v));
      return api.get<{ logs: AuditLogRow[]; total: number; page: number; totalPages: number }>(
        `/api/admin/audit-log?${q.toString()}`,
      );
    },
  },

  providers: () => api.get<ProvidersStatus>("/api/admin/providers"),

  settings: {
    list: () => api.get<Array<{ id: number; key: string; value: string; label: string; description: string | null }>>(`/api/admin/settings`),
    update: (key: string, value: string) => api.patch(`/api/admin/settings/${key}`, { value }),
  },
};
