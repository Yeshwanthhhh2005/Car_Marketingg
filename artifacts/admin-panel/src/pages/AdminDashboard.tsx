import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useGetAdminStats, useAdminListCars, useAdminListUsers } from "@workspace/api-client-react";
import {
  BarChart3, Users, Car, DollarSign, Shield, Settings, AlertTriangle,
  CheckCircle2, XCircle, Search, ShoppingBag, ChevronRight, Pencil,
  X, RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell,
} from "recharts";

const SIDEBAR_ITEMS = [
  { key: "overview",      label: "Overview",          icon: BarChart3 },
  { key: "cars",          label: "Manage Cars",        icon: Car },
  { key: "users",         label: "Manage Users",       icon: Users },
  { key: "sell-listings", label: "Sell Requests",      icon: ShoppingBag },
  { key: "inspections",   label: "Inspections",        icon: Shield },
  { key: "settings",      label: "Platform Settings",  icon: Settings },
];

const FUEL_DIST = [
  { name: "Petrol",   value: 45, color: "#3b82f6" },
  { name: "Diesel",   value: 30, color: "#8b5cf6" },
  { name: "Electric", value: 15, color: "#22c55e" },
  { name: "CNG",      value: 10, color: "#f59e0b" },
];

type SellListing = {
  id: number; userId: number; carId: number | null; status: string;
  brand: string; model: string; year: number; kmDriven: number;
  fuelType: string; transmission: string; city: string;
  askingPrice: number; offeredPrice: number | null;
  registrationNumber: string | null; inspectionDate: string | null;
  createdAt: string | null;
};
type PlatformSetting = { id: number; key: string; value: string; label: string; description: string | null };
type AdminInspection = {
  id: number; carId: number; car?: { id: number; title: string; city: string; images: string[] } | null;
  inspectorId: number | null; scheduledDate: string; status: string; address: string; overallScore: number | null;
};

function apiFetch<T>(path: string, opts?: RequestInit): Promise<T> {
  const token = localStorage.getItem("admin_token");
  return fetch(path, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts?.headers ?? {}),
    },
  }).then(async (r) => {
    const data = await r.json();
    if (!r.ok) throw new Error(data?.error ?? "Request failed");
    return data as T;
  });
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [carSearch, setCarSearch] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [editingValue, setEditingValue] = useState<Record<string, string>>({});
  const [carPage, setCarPage] = useState(1);
  const [userPage, setUserPage] = useState(1);
  const { toast } = useToast();
  const qc = useQueryClient();

  // ─── Data queries ──────────────────────────────────────────────────────────
  const { data: stats, isLoading: loadingStats } = useGetAdminStats();

  const { data: carsData, isLoading: loadingCars } = useAdminListCars(
    { page: carPage } as any,
    { query: { enabled: activeTab === "cars" } },
  );

  const { data: usersData, isLoading: loadingUsers } = useAdminListUsers(
    { page: userPage } as any,
    { query: { enabled: activeTab === "users" } },
  );

  const { data: sellListings, isLoading: loadingSell } = useQuery<{ listings: SellListing[]; total: number; totalPages: number }>({
    queryKey: ["admin-sell-listings"],
    queryFn: () => apiFetch("/api/admin/sell-listings?limit=20"),
    enabled: activeTab === "sell-listings",
  });

  const { data: inspections, isLoading: loadingInspections } = useQuery<AdminInspection[]>({
    queryKey: ["admin-inspections"],
    queryFn: () => apiFetch("/api/admin/inspections"),
    enabled: activeTab === "inspections",
  });

  const { data: settings, isLoading: loadingSettings } = useQuery<PlatformSetting[]>({
    queryKey: ["admin-settings"],
    queryFn: () => apiFetch("/api/admin/settings"),
    enabled: activeTab === "settings",
  });

  // ─── Mutations ─────────────────────────────────────────────────────────────
  const updateCarStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiFetch(`/api/admin/cars/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["adminListCars"] }); toast({ title: "Car status updated" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateUserRole = useMutation({
    mutationFn: ({ id, role }: { id: number; role: string }) =>
      apiFetch(`/api/admin/users/${id}`, { method: "PATCH", body: JSON.stringify({ role }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["adminListUsers"] }); toast({ title: "User role updated" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateListingStatus = useMutation({
    mutationFn: ({ id, status, offeredPrice }: { id: number; status: string; offeredPrice?: number }) =>
      apiFetch(`/api/admin/sell-listings/${id}`, { method: "PATCH", body: JSON.stringify({ status, offeredPrice }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-sell-listings"] }); toast({ title: "Listing updated" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateSetting = useMutation({
    mutationFn: ({ key, value }: { key: string; value: string }) =>
      apiFetch(`/api/admin/settings/${key}`, { method: "PATCH", body: JSON.stringify({ value }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-settings"] }); toast({ title: "Setting saved" }); setEditingValue({}); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateInspection = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiFetch(`/api/admin/inspections/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-inspections"] }); toast({ title: "Inspection updated" }); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  // ─── Stat cards ────────────────────────────────────────────────────────────
  const statCards = [
    { label: "Total Revenue", value: `₹${((stats?.totalRevenue ?? 0) / 100000).toFixed(1)}L`, icon: DollarSign, color: "text-green-500", bg: "bg-green-50 dark:bg-green-950/30", change: "+18%" },
    { label: "Total Users",   value: stats?.totalUsers?.toLocaleString() ?? "0",              icon: Users,       color: "text-blue-500",   bg: "bg-blue-50 dark:bg-blue-950/30",   change: "+12%" },
    { label: "Active Listings",value: (stats as any)?.activeCarsCount?.toLocaleString() ?? (stats as any)?.totalCars?.toLocaleString() ?? "0", icon: Car, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-950/30", change: "+7%" },
    { label: "Pending Review", value: (stats as any)?.pendingCarsCount?.toLocaleString() ?? stats?.pendingApprovals?.toLocaleString() ?? "0", icon: AlertTriangle, color: "text-orange-500", bg: "bg-orange-50 dark:bg-orange-950/30", change: "" },
  ];

  const revenueData = (stats as any)?.revenueByMonth ?? [];

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className="w-64 flex-shrink-0 hidden md:block">
            <div className="bg-card border rounded-2xl overflow-hidden sticky top-20">
              <div className="p-5 bg-gradient-to-br from-slate-900 to-slate-800 text-white">
                <div className="flex items-center gap-2 mb-1">
                  <Shield className="w-5 h-5 text-blue-400" />
                  <span className="font-bold">Admin Panel</span>
                </div>
                <p className="text-xs text-slate-400">AutoPrime Control Center</p>
              </div>
              <nav className="p-2">
                {SIDEBAR_ITEMS.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${activeTab === key ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground hover:text-foreground"}`}
                    data-testid={`admin-nav-${key}`}
                  >
                    <Icon className="w-4 h-4" /> {label}
                  </button>
                ))}
              </nav>
            </div>
          </aside>

          {/* Main content */}
          <div className="flex-1 min-w-0">

            {/* ── Overview ─────────────────────────────────────────────── */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div>
                  <h1 className="text-2xl font-bold mb-1">Platform Overview</h1>
                  <p className="text-muted-foreground">Real-time metrics for AutoPrime</p>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {statCards.map(({ label, value, icon: Icon, color, bg, change }) => (
                    <div key={label} className="bg-card border rounded-2xl p-5">
                      <div className="flex items-center justify-between mb-3">
                        <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center`}>
                          <Icon className={`w-5 h-5 ${color}`} />
                        </div>
                        {change && <Badge variant="secondary" className="text-xs text-green-600">{change}</Badge>}
                      </div>
                      <div className="text-2xl font-bold">{loadingStats ? <Skeleton className="h-7 w-16" /> : value}</div>
                      <div className="text-xs text-muted-foreground mt-1">{label}</div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-card border rounded-2xl p-5">
                    <h2 className="font-semibold mb-4">Monthly Sales</h2>
                    {revenueData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={revenueData}>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
                          <Bar dataKey="carsold" fill="hsl(var(--primary))" radius={[4,4,0,0]} name="Cars Sold" />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : <Skeleton className="h-[220px]" />}
                  </div>

                  <div className="bg-card border rounded-2xl p-5">
                    <h2 className="font-semibold mb-4">Fuel Type Distribution</h2>
                    <div className="flex items-center gap-6">
                      <ResponsiveContainer width="60%" height={200}>
                        <PieChart>
                          <Pie data={FUEL_DIST} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                            {FUEL_DIST.map(({ name, color }) => <Cell key={name} fill={color} />)}
                          </Pie>
                          <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="space-y-2 flex-1">
                        {FUEL_DIST.map(({ name, value, color }) => (
                          <div key={name} className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full" style={{ background: color }} />
                              <span>{name}</span>
                            </div>
                            <span className="font-medium">{value}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-card border rounded-2xl p-5">
                  <h2 className="font-semibold mb-4">Revenue Trend</h2>
                  {revenueData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={180}>
                      <LineChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} formatter={(v: any) => [`₹${(v/100000).toFixed(1)}L`, "Revenue"]} />
                        <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : <Skeleton className="h-[180px]" />}
                </div>
              </div>
            )}

            {/* ── Cars ─────────────────────────────────────────────────── */}
            {activeTab === "cars" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-2xl font-bold">Manage Cars</h1>
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <Input value={carSearch} onChange={e => setCarSearch(e.target.value)} placeholder="Search cars…" className="pl-9 w-56" data-testid="input-search-cars" />
                    </div>
                    <Button variant="outline" size="sm" onClick={() => qc.invalidateQueries({ queryKey: ["adminListCars"] })}><RefreshCw className="w-4 h-4" /></Button>
                  </div>
                </div>

                {loadingCars ? (
                  <div className="space-y-3">{[0,1,2,3].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
                ) : (
                  <>
                    <div className="bg-card border rounded-2xl overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-muted/50 border-b">
                          <tr>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Car</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Price</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">City</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Score</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {(carsData?.cars ?? [])
                            .filter(c => !carSearch || c.title?.toLowerCase().includes(carSearch.toLowerCase()))
                            .map(car => (
                              <tr key={car.id} className="hover:bg-muted/30 transition-colors" data-testid={`row-car-${car.id}`}>
                                <td className="px-4 py-3">
                                  <div className="font-medium truncate max-w-[200px]">{car.title}</div>
                                  <div className="text-xs text-muted-foreground">{car.year} · {car.fuelType}</div>
                                </td>
                                <td className="px-4 py-3 font-medium">₹{((car.price ?? 0) / 100000).toFixed(1)}L</td>
                                <td className="px-4 py-3 text-muted-foreground">{car.city}</td>
                                <td className="px-4 py-3">
                                  <Badge variant={car.status === "available" ? "default" : car.status === "sold" ? "secondary" : "outline"} className="capitalize text-xs">{car.status}</Badge>
                                </td>
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-1">
                                    <span>{car.inspectionScore?.toFixed(0) ?? "—"}</span>
                                    {car.isCertified && <Shield className="w-3 h-3 text-primary" />}
                                  </div>
                                </td>
                                <td className="px-4 py-3">
                                  <div className="flex gap-2 flex-wrap">
                                    {car.status !== "available" && (
                                      <Button size="sm" variant="outline" className="h-7 text-xs"
                                        disabled={updateCarStatus.isPending}
                                        onClick={() => updateCarStatus.mutate({ id: car.id, status: "available" })}
                                        data-testid={`button-approve-${car.id}`}
                                      >Approve</Button>
                                    )}
                                    {car.status !== "rejected" && (
                                      <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive"
                                        disabled={updateCarStatus.isPending}
                                        onClick={() => updateCarStatus.mutate({ id: car.id, status: "rejected" })}
                                        data-testid={`button-remove-${car.id}`}
                                      >Reject</Button>
                                    )}
                                    {car.status !== "sold" && (
                                      <Button size="sm" variant="ghost" className="h-7 text-xs text-muted-foreground"
                                        disabled={updateCarStatus.isPending}
                                        onClick={() => updateCarStatus.mutate({ id: car.id, status: "sold" })}
                                      >Mark Sold</Button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>

                    {(carsData as any)?.totalPages > 1 && (
                      <div className="flex items-center justify-center gap-3 mt-4">
                        <Button variant="outline" size="sm" disabled={carPage === 1} onClick={() => setCarPage(p => p - 1)}>Prev</Button>
                        <span className="text-sm text-muted-foreground">Page {carPage} of {(carsData as any).totalPages}</span>
                        <Button variant="outline" size="sm" disabled={carPage >= (carsData as any).totalPages} onClick={() => setCarPage(p => p + 1)}>Next</Button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* ── Users ────────────────────────────────────────────────── */}
            {activeTab === "users" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-2xl font-bold">Manage Users</h1>
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <Input value={userSearch} onChange={e => setUserSearch(e.target.value)} placeholder="Search users…" className="pl-9 w-56" data-testid="input-search-users" />
                    </div>
                    <Button variant="outline" size="sm" onClick={() => qc.invalidateQueries({ queryKey: ["adminListUsers"] })}><RefreshCw className="w-4 h-4" /></Button>
                  </div>
                </div>
                {loadingUsers ? (
                  <div className="space-y-3">{[0,1,2,3].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
                ) : (
                  <>
                    <div className="bg-card border rounded-2xl overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-muted/50 border-b">
                          <tr>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">User</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Phone</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Role</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Joined</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {(usersData?.users ?? [])
                            .filter(u => !userSearch || u.name?.toLowerCase().includes(userSearch.toLowerCase()) || u.email?.toLowerCase().includes(userSearch.toLowerCase()))
                            .map(user => (
                              <tr key={user.id} className="hover:bg-muted/30 transition-colors" data-testid={`row-user-${user.id}`}>
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-2">
                                    {user.avatarUrl && <img src={user.avatarUrl} alt={user.name} className="w-7 h-7 rounded-full object-cover" />}
                                    <div>
                                      <div className="font-medium">{user.name}</div>
                                      <div className="text-xs text-muted-foreground">{user.email}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-muted-foreground">{user.phone}</td>
                                <td className="px-4 py-3">
                                  <select
                                    value={user.role}
                                    onChange={e => updateUserRole.mutate({ id: user.id, role: e.target.value })}
                                    className="text-xs border rounded-lg px-2 py-1 bg-background capitalize"
                                    data-testid={`select-role-${user.id}`}
                                  >
                                    {["buyer","seller","admin","inspector","delivery"].map(r => (
                                      <option key={r} value={r}>{r}</option>
                                    ))}
                                  </select>
                                </td>
                                <td className="px-4 py-3">
                                  {user.isVerified
                                    ? <div className="flex items-center gap-1 text-green-500 text-xs"><CheckCircle2 className="w-3 h-3" /> Verified</div>
                                    : <div className="flex items-center gap-1 text-muted-foreground text-xs"><XCircle className="w-3 h-3" /> Unverified</div>}
                                </td>
                                <td className="px-4 py-3 text-muted-foreground text-xs">
                                  {user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN") : "—"}
                                </td>
                                <td className="px-4 py-3">
                                  <Button size="sm" variant="outline" className="h-7 text-xs" data-testid={`button-view-user-${user.id}`}
                                    onClick={() => window.open(`/users/${user.id}`, "_blank")}
                                  >View</Button>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                    {(usersData as any)?.totalPages > 1 && (
                      <div className="flex items-center justify-center gap-3 mt-4">
                        <Button variant="outline" size="sm" disabled={userPage === 1} onClick={() => setUserPage(p => p - 1)}>Prev</Button>
                        <span className="text-sm text-muted-foreground">Page {userPage} of {(usersData as any).totalPages}</span>
                        <Button variant="outline" size="sm" disabled={userPage >= (usersData as any).totalPages} onClick={() => setUserPage(p => p + 1)}>Next</Button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* ── Sell listings ─────────────────────────────────────────── */}
            {activeTab === "sell-listings" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-2xl font-bold">Sell Requests</h1>
                  <Button variant="outline" size="sm" onClick={() => qc.invalidateQueries({ queryKey: ["admin-sell-listings"] })}><RefreshCw className="w-4 h-4" /></Button>
                </div>
                {loadingSell ? (
                  <div className="space-y-3">{[0,1,2,3].map(i => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
                ) : (sellListings?.listings ?? []).length === 0 ? (
                  <div className="text-center py-20 bg-card border rounded-2xl text-muted-foreground">No sell requests yet.</div>
                ) : (
                  <div className="bg-card border rounded-2xl overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50 border-b">
                        <tr>
                          <th className="text-left px-4 py-3 font-medium text-muted-foreground">Car</th>
                          <th className="text-left px-4 py-3 font-medium text-muted-foreground">Asking Price</th>
                          <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                          <th className="text-left px-4 py-3 font-medium text-muted-foreground">Submitted</th>
                          <th className="text-left px-4 py-3 font-medium text-muted-foreground">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {(sellListings?.listings ?? []).map(listing => (
                          <tr key={listing.id} className="hover:bg-muted/30">
                            <td className="px-4 py-3">
                              <div className="font-medium">{listing.year} {listing.brand} {listing.model}</div>
                              <div className="text-xs text-muted-foreground">{listing.kmDriven.toLocaleString()} km · {listing.city}</div>
                            </td>
                            <td className="px-4 py-3 font-medium">₹{(listing.askingPrice / 100000).toFixed(1)}L</td>
                            <td className="px-4 py-3">
                              <Badge variant={listing.status === "completed" ? "default" : listing.status === "rejected" ? "destructive" : "secondary"} className="capitalize text-xs">
                                {listing.status.replace(/_/g, " ")}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-xs text-muted-foreground">
                              {listing.createdAt ? new Date(listing.createdAt).toLocaleDateString("en-IN") : "—"}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex gap-2 flex-wrap">
                                {listing.status === "valuation_pending" && (
                                  <Button size="sm" className="h-7 text-xs"
                                    onClick={() => updateListingStatus.mutate({ id: listing.id, status: "inspection_scheduled" })}
                                    disabled={updateListingStatus.isPending}
                                  >Schedule Inspection</Button>
                                )}
                                {listing.status === "inspection_scheduled" && (
                                  <Button size="sm" className="h-7 text-xs"
                                    onClick={() => updateListingStatus.mutate({ id: listing.id, status: "offer_made", offeredPrice: Math.round(listing.askingPrice * 0.92) })}
                                    disabled={updateListingStatus.isPending}
                                  >Make Offer</Button>
                                )}
                                {listing.status === "offer_made" && (
                                  <Button size="sm" className="h-7 text-xs"
                                    onClick={() => updateListingStatus.mutate({ id: listing.id, status: "pickup_scheduled" })}
                                    disabled={updateListingStatus.isPending}
                                  >Schedule Pickup</Button>
                                )}
                                {listing.status === "pickup_scheduled" && (
                                  <Button size="sm" className="h-7 text-xs"
                                    onClick={() => updateListingStatus.mutate({ id: listing.id, status: "completed" })}
                                    disabled={updateListingStatus.isPending}
                                  >Mark Done</Button>
                                )}
                                {!["completed","rejected"].includes(listing.status) && (
                                  <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive"
                                    onClick={() => updateListingStatus.mutate({ id: listing.id, status: "rejected" })}
                                    disabled={updateListingStatus.isPending}
                                  ><X className="w-3 h-3" /></Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ── Inspections ───────────────────────────────────────────── */}
            {activeTab === "inspections" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-2xl font-bold">Inspections</h1>
                  <Button variant="outline" size="sm" onClick={() => qc.invalidateQueries({ queryKey: ["admin-inspections"] })}><RefreshCw className="w-4 h-4" /></Button>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  {[
                    { label: "Scheduled",   color: "text-orange-500", val: (inspections ?? []).filter(i => i.status === "scheduled").length },
                    { label: "In Progress", color: "text-blue-500",   val: (inspections ?? []).filter(i => i.status === "in_progress").length },
                    { label: "Completed",   color: "text-green-500",  val: (inspections ?? []).filter(i => i.status === "completed").length },
                  ].map(({ label, color, val }) => (
                    <div key={label} className="bg-card border rounded-2xl p-5 text-center">
                      <div className={`text-3xl font-bold ${color}`}>{loadingInspections ? "—" : val}</div>
                      <div className="text-sm text-muted-foreground mt-1">{label}</div>
                    </div>
                  ))}
                </div>

                {loadingInspections ? (
                  <div className="space-y-3">{[0,1,2].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
                ) : (
                  <div className="bg-card border rounded-2xl overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50 border-b">
                        <tr>
                          <th className="text-left px-4 py-3 font-medium text-muted-foreground">Car</th>
                          <th className="text-left px-4 py-3 font-medium text-muted-foreground">Date</th>
                          <th className="text-left px-4 py-3 font-medium text-muted-foreground">Address</th>
                          <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                          <th className="text-left px-4 py-3 font-medium text-muted-foreground">Score</th>
                          <th className="text-left px-4 py-3 font-medium text-muted-foreground">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {(inspections ?? []).map(insp => (
                          <tr key={insp.id} className="hover:bg-muted/30">
                            <td className="px-4 py-3">
                              <div className="font-medium">{insp.car?.title ?? `Car #${insp.carId}`}</div>
                              <div className="text-xs text-muted-foreground">{insp.car?.city}</div>
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">{insp.scheduledDate}</td>
                            <td className="px-4 py-3 text-muted-foreground text-xs truncate max-w-[150px]">{insp.address}</td>
                            <td className="px-4 py-3">
                              <Badge variant={insp.status === "completed" ? "default" : insp.status === "in_progress" ? "secondary" : "outline"} className="capitalize text-xs">
                                {insp.status.replace("_"," ")}
                              </Badge>
                            </td>
                            <td className="px-4 py-3">{insp.overallScore ? `${insp.overallScore}/100` : "—"}</td>
                            <td className="px-4 py-3">
                              <div className="flex gap-2">
                                {insp.status === "scheduled" && (
                                  <Button size="sm" variant="outline" className="h-7 text-xs"
                                    onClick={() => updateInspection.mutate({ id: insp.id, status: "in_progress" })}
                                    disabled={updateInspection.isPending}
                                  >Start</Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ── Settings ─────────────────────────────────────────────── */}
            {activeTab === "settings" && (
              <div>
                <h1 className="text-2xl font-bold mb-6">Platform Settings</h1>
                {loadingSettings ? (
                  <div className="space-y-4">{[0,1,2,3,4].map(i => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
                ) : (
                  <div className="space-y-4">
                    {(settings ?? []).map((setting) => (
                      <div key={setting.key} className="bg-card border rounded-2xl p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <p className="font-medium">{setting.label}</p>
                            <p className="text-sm text-muted-foreground">{setting.description}</p>
                          </div>
                          <div className="flex items-center gap-3 min-w-[200px]">
                            {editingValue[setting.key] !== undefined ? (
                              <>
                                <Input
                                  value={editingValue[setting.key]}
                                  onChange={e => setEditingValue(prev => ({ ...prev, [setting.key]: e.target.value }))}
                                  className="h-8 text-sm w-28"
                                  autoFocus
                                />
                                <Button size="sm" className="h-8 text-xs" disabled={updateSetting.isPending}
                                  onClick={() => updateSetting.mutate({ key: setting.key, value: editingValue[setting.key] })}
                                >Save</Button>
                                <Button size="sm" variant="ghost" className="h-8 text-xs"
                                  onClick={() => setEditingValue(prev => { const next = { ...prev }; delete next[setting.key]; return next; })}
                                ><X className="w-3 h-3" /></Button>
                              </>
                            ) : (
                              <>
                                <span className="text-sm font-medium text-primary">{setting.value}</span>
                                <Button size="sm" variant="outline" className="h-8 text-xs"
                                  onClick={() => setEditingValue(prev => ({ ...prev, [setting.key]: setting.value }))}
                                  data-testid={`button-edit-setting-${setting.key}`}
                                ><Pencil className="w-3 h-3 mr-1" />Edit</Button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
