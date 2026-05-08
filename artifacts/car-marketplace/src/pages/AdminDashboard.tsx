import { useState } from "react";
import { useGetAdminStats, useAdminListCars, useAdminListUsers } from "@workspace/api-client-react";
import { BarChart3, Users, Car, DollarSign, Shield, TrendingUp, Settings, AlertTriangle, CheckCircle2, XCircle, Search, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";

const SIDEBAR_ITEMS = [
  { key: "overview", label: "Overview", icon: BarChart3 },
  { key: "cars", label: "Manage Cars", icon: Car },
  { key: "users", label: "Manage Users", icon: Users },
  { key: "inspections", label: "Inspections", icon: Shield },
  { key: "settings", label: "Platform Settings", icon: Settings },
];

const MONTHLY_SALES = [
  { month: "Jul", sales: 42, revenue: 1820 },
  { month: "Aug", sales: 58, revenue: 2540 },
  { month: "Sep", sales: 49, revenue: 2130 },
  { month: "Oct", sales: 72, revenue: 3150 },
  { month: "Nov", sales: 83, revenue: 3640 },
  { month: "Dec", sales: 95, revenue: 4200 },
];

const FUEL_DIST = [
  { name: "Petrol", value: 45, color: "#3b82f6" },
  { name: "Diesel", value: 30, color: "#8b5cf6" },
  { name: "Electric", value: 15, color: "#22c55e" },
  { name: "CNG", value: 10, color: "#f59e0b" },
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [carSearch, setCarSearch] = useState("");
  const [userSearch, setUserSearch] = useState("");

  const { data: stats, isLoading: loadingStats } = useGetAdminStats();
  const { data: carsData, isLoading: loadingCars } = useAdminListCars({ page: 1, limit: 20 }, {
    query: { enabled: activeTab === "cars" },
  });
  const { data: usersData, isLoading: loadingUsers } = useAdminListUsers({ page: 1, limit: 20 }, {
    query: { enabled: activeTab === "users" },
  });

  const statCards = [
    { label: "Total Revenue", value: `₹${((stats?.totalRevenue ?? 0) / 100000).toFixed(1)}L`, icon: DollarSign, color: "text-green-500", bg: "bg-green-50 dark:bg-green-950/30", change: "+18%" },
    { label: "Total Users", value: stats?.totalUsers?.toLocaleString() ?? "0", icon: Users, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-950/30", change: "+12%" },
    { label: "Active Listings", value: stats?.activeCarsCount?.toLocaleString() ?? "0", icon: Car, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-950/30", change: "+7%" },
    { label: "Pending Review", value: stats?.pendingCarsCount?.toLocaleString() ?? "0", icon: AlertTriangle, color: "text-orange-500", bg: "bg-orange-50 dark:bg-orange-950/30", change: "" },
  ];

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

          {/* Main Content */}
          <div className="flex-1 min-w-0">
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
                    <h2 className="font-semibold mb-4">Monthly Sales & Revenue</h2>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={MONTHLY_SALES}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
                        <Bar dataKey="sales" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Cars Sold" />
                      </BarChart>
                    </ResponsiveContainer>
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
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={MONTHLY_SALES}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} formatter={(v: any) => [`₹${v}K`, "Revenue"]} />
                      <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {activeTab === "cars" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-2xl font-bold">Manage Cars</h1>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input value={carSearch} onChange={e => setCarSearch(e.target.value)} placeholder="Search cars..." className="pl-9 w-56" data-testid="input-search-cars" />
                  </div>
                </div>
                {loadingCars ? (
                  <div className="space-y-3">{[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
                ) : (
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
                                <div className="flex gap-2">
                                  <Button size="sm" variant="outline" className="h-7 text-xs" data-testid={`button-approve-${car.id}`}>Approve</Button>
                                  <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive" data-testid={`button-remove-${car.id}`}>Remove</Button>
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

            {activeTab === "users" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-2xl font-bold">Manage Users</h1>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input value={userSearch} onChange={e => setUserSearch(e.target.value)} placeholder="Search users..." className="pl-9 w-56" data-testid="input-search-users" />
                  </div>
                </div>
                {loadingUsers ? (
                  <div className="space-y-3">{[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
                ) : (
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
                          .filter(u => !userSearch || u.name?.toLowerCase().includes(userSearch.toLowerCase()))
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
                              <td className="px-4 py-3"><Badge variant="secondary" className="capitalize text-xs">{user.role}</Badge></td>
                              <td className="px-4 py-3">
                                {user.isVerified ? (
                                  <div className="flex items-center gap-1 text-green-500 text-xs"><CheckCircle2 className="w-3 h-3" /> Verified</div>
                                ) : (
                                  <div className="flex items-center gap-1 text-muted-foreground text-xs"><XCircle className="w-3 h-3" /> Unverified</div>
                                )}
                              </td>
                              <td className="px-4 py-3 text-muted-foreground text-xs">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</td>
                              <td className="px-4 py-3">
                                <Button size="sm" variant="outline" className="h-7 text-xs" data-testid={`button-view-user-${user.id}`}>View</Button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === "inspections" && (
              <div>
                <h1 className="text-2xl font-bold mb-6">Inspections</h1>
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {[["Pending", "8", "orange"], ["In Progress", "3", "blue"], ["Completed", "142", "green"]].map(([label, val, color]) => (
                    <div key={label} className="bg-card border rounded-2xl p-5 text-center">
                      <div className={`text-3xl font-bold text-${color}-500`}>{val}</div>
                      <div className="text-sm text-muted-foreground mt-1">{label}</div>
                    </div>
                  ))}
                </div>
                <div className="bg-card border rounded-2xl p-5">
                  <h3 className="font-semibold mb-4">Recent Inspection Assignments</h3>
                  <div className="space-y-3">
                    {[
                      { car: "2022 BMW 3 Series", inspector: "Arjun Singh", date: "Today 2PM", status: "pending" },
                      { car: "2023 Hyundai Creta", inspector: "Rahul Kumar", date: "Today 11AM", status: "in_progress" },
                      { car: "2020 Maruti Swift", inspector: "Priya Nair", date: "Yesterday", status: "completed" },
                    ].map(item => (
                      <div key={item.car} className="flex items-center justify-between p-3 bg-muted/50 rounded-xl">
                        <div>
                          <p className="font-medium text-sm">{item.car}</p>
                          <p className="text-xs text-muted-foreground">{item.inspector} · {item.date}</p>
                        </div>
                        <Badge variant={item.status === "completed" ? "default" : item.status === "in_progress" ? "secondary" : "outline"} className="capitalize text-xs">{item.status.replace("_", " ")}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "settings" && (
              <div>
                <h1 className="text-2xl font-bold mb-6">Platform Settings</h1>
                <div className="space-y-4">
                  {[
                    { title: "Inspection Fee", desc: "Set the base fee for car inspections", value: "₹2,500" },
                    { title: "Platform Commission", desc: "Commission on each successful sale", value: "2.5%" },
                    { title: "Financing Partners", desc: "Manage bank integrations", value: "8 active" },
                    { title: "Certification Threshold", desc: "Minimum score for AutoPrime Certified badge", value: "80/100" },
                  ].map(({ title, desc, value }) => (
                    <div key={title} className="bg-card border rounded-2xl p-5 flex items-center justify-between">
                      <div>
                        <p className="font-medium">{title}</p>
                        <p className="text-sm text-muted-foreground">{desc}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-primary">{value}</span>
                        <Button size="sm" variant="outline" className="h-8 text-xs" data-testid={`button-edit-setting-${title.toLowerCase().replace(/ /g, "-")}`}>Edit</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
