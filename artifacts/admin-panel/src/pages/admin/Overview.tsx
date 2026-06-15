import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend,
} from "recharts";
import {
  Users, Car, DollarSign, AlertTriangle, CreditCard, Banknote,
  Shield, ShoppingBag, FileCheck, Route, ArrowRight,
} from "lucide-react";
import { Topbar } from "@/components/admin/Topbar";
import { StatCard } from "@/components/admin/StatCard";
import { adminApi } from "@/lib/api";

const FUEL_COLORS: Record<string, string> = {
  petrol: "#3b82f6", diesel: "#8b5cf6", electric: "#22c55e",
  cng: "#f59e0b", hybrid: "#ec4899",
};

export default function Overview() {
  const { data: stats, isLoading, refetch } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => adminApi.stats(),
  });

  const user = (() => {
    try { return JSON.parse(localStorage.getItem("admin_user") ?? "{}"); } catch { return {}; }
  })();

  const logout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");
    location.reload();
  };

  const revenueData = stats?.revenueByMonth ?? [];
  const fuelData = (stats?.fuelDistribution ?? []).map((f) => ({
    name: f.fuelType,
    value: f.count,
    color: FUEL_COLORS[f.fuelType?.toLowerCase()] ?? "#94a3b8",
  }));
  const paymentsData = (stats?.paymentsByStatus ?? []).map((p) => ({
    name: p.status,
    count: p.count,
  }));

  return (
    <div className="space-y-6">
      <Topbar
        title="Platform Overview"
        description="Real-time KPIs across cars, users, payments, KYC and financing"
        user={user.role ? user : undefined}
        onLogout={logout}
        onRefresh={() => refetch()}
      />

      {/* Money row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total revenue (sold cars)"
          value={`₹${((stats?.totalRevenue ?? 0) / 100000).toFixed(1)}L`}
          icon={DollarSign} tone="green" loading={isLoading}
        />
        <StatCard
          label="Payments volume (this month)"
          value={`₹${((stats?.paymentsVolumeThisMonth ?? 0) / 100000).toFixed(1)}L`}
          icon={CreditCard} tone="green" loading={isLoading}
          hint={`${stats?.paymentsThisMonth ?? 0} successful payments`}
        />
        <StatCard
          label="Failed payments today"
          value={stats?.paymentsFailedToday ?? 0}
          icon={AlertTriangle} tone={stats?.paymentsFailedToday ? "red" : "slate"} loading={isLoading}
        />
        <StatCard
          label="Loan apps awaiting review"
          value={stats?.pendingFinancing ?? 0}
          icon={Banknote} tone="orange" loading={isLoading}
        />
      </div>

      {/* Inventory + people */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total users" value={stats?.totalUsers?.toLocaleString() ?? "0"} icon={Users} tone="blue" loading={isLoading} />
        <StatCard label="Active listings" value={stats?.activeCarsCount?.toLocaleString() ?? "0"} icon={Car} tone="purple" loading={isLoading} />
        <StatCard label="Pending car approvals" value={stats?.pendingApprovals ?? 0} icon={AlertTriangle} tone="orange" loading={isLoading} />
        <StatCard label="KYC-verified users (PAN)" value={stats?.kycVerifiedCount?.toLocaleString() ?? "0"} icon={FileCheck} tone="green" loading={isLoading} />
      </div>

      {/* Action queue */}
      <div className="bg-card border rounded-2xl p-5">
        <h2 className="font-semibold mb-4">Action queue</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <QueueLink href="/sell-requests" icon={ShoppingBag} count={stats?.pendingSellListings ?? 0} label="Sell requests awaiting valuation" />
          <QueueLink href="/inspections"   icon={Shield}      count={stats?.pendingInspections ?? 0}   label="Inspections to schedule / complete" />
          <QueueLink href="/test-drives"   icon={Route}       count={stats?.activeTestDrives ?? 0}     label="Active test drives" />
          <QueueLink href="/financing"     icon={Banknote}    count={stats?.pendingFinancing ?? 0}     label="Loan applications under review" />
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border rounded-2xl p-5">
          <h2 className="font-semibold mb-4">Cars sold by month</h2>
          {revenueData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                <Bar dataKey="carsold" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Cars Sold" />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-[240px] flex items-center justify-center text-sm text-muted-foreground">No sales data yet</div>}
        </div>

        <div className="bg-card border rounded-2xl p-5">
          <h2 className="font-semibold mb-4">Revenue trend</h2>
          {revenueData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: any) => `₹${(v / 100000).toFixed(1)}L`} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
                  formatter={(v: any) => [`₹${(v / 100000).toFixed(1)}L`, "Revenue"]}
                />
                <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <div className="h-[240px] flex items-center justify-center text-sm text-muted-foreground">No revenue data yet</div>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border rounded-2xl p-5">
          <h2 className="font-semibold mb-4">Fuel-type distribution</h2>
          {fuelData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={fuelData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={3} dataKey="value" nameKey="name">
                  {fuelData.map((d) => <Cell key={d.name} fill={d.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="h-[240px] flex items-center justify-center text-sm text-muted-foreground">No cars yet</div>}
        </div>

        <div className="bg-card border rounded-2xl p-5">
          <h2 className="font-semibold mb-4">Payments by status</h2>
          {paymentsData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={paymentsData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-[240px] flex items-center justify-center text-sm text-muted-foreground">No payments yet</div>}
        </div>
      </div>
    </div>
  );
}

function QueueLink({ href, icon: Icon, count, label }: { href: string; icon: React.ComponentType<{ className?: string }>; count: number; label: string }) {
  return (
    <Link href={href} className={`block p-4 rounded-xl border bg-muted/30 hover:bg-muted/60 transition`}>
      <div className="flex items-start justify-between mb-2">
        <Icon className="w-5 h-5 text-primary" />
        <ArrowRight className="w-4 h-4 text-muted-foreground" />
      </div>
      <div className="text-2xl font-bold">{count}</div>
      <div className="text-xs text-muted-foreground mt-1 leading-snug">{label}</div>
    </Link>
  );
}
