import { Link, useLocation } from "wouter";
import {
  BarChart3, Car, ShoppingBag, Shield, Route, Users, FileCheck,
  CreditCard, Banknote, FileSearch, ServerCog, Settings, ClipboardList,
  Search,
} from "lucide-react";

interface NavGroup {
  label: string;
  items: Array<{
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeKey?: keyof BadgeMap;
  }>;
}

export interface BadgeMap {
  pendingApprovals?: number;
  pendingInspections?: number;
  pendingSellListings?: number;
  pendingFinancing?: number;
  activeTestDrives?: number;
  paymentsFailedToday?: number;
}

const GROUPS: NavGroup[] = [
  {
    label: "Dashboard",
    items: [{ href: "/", label: "Overview", icon: BarChart3 }],
  },
  {
    label: "Catalogue",
    items: [
      { href: "/cars", label: "Cars", icon: Car, badgeKey: "pendingApprovals" },
      { href: "/sell-requests", label: "Sell Requests", icon: ShoppingBag, badgeKey: "pendingSellListings" },
      { href: "/test-drives", label: "Test Drives", icon: Route, badgeKey: "activeTestDrives" },
      { href: "/inspections", label: "Inspections", icon: Shield, badgeKey: "pendingInspections" },
      { href: "/vehicle-lookups", label: "Vehicle Lookups", icon: FileSearch },
    ],
  },
  {
    label: "Users & Compliance",
    items: [
      { href: "/users", label: "Users", icon: Users },
      { href: "/kyc", label: "KYC", icon: FileCheck },
      { href: "/audit", label: "Audit Log", icon: ClipboardList },
    ],
  },
  {
    label: "Money",
    items: [
      { href: "/payments", label: "Payments", icon: CreditCard, badgeKey: "paymentsFailedToday" },
      { href: "/financing", label: "Financing", icon: Banknote, badgeKey: "pendingFinancing" },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/providers", label: "Providers", icon: ServerCog },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export function Sidebar({ badges }: { badges?: BadgeMap }) {
  const [location] = useLocation();

  return (
    <aside className="w-60 flex-shrink-0 hidden md:block">
      <div className="bg-card border rounded-2xl overflow-hidden sticky top-4">
        <div className="p-5 bg-gradient-to-br from-slate-900 to-slate-800 text-white">
          <div className="flex items-center gap-2 mb-1">
            <Shield className="w-5 h-5 text-blue-400" />
            <span className="font-bold">Admin Panel</span>
          </div>
          <p className="text-xs text-slate-400">AutoPrime Control Center</p>
        </div>
        <nav className="p-2 space-y-4">
          {GROUPS.map((g) => (
            <div key={g.label}>
              <div className="px-3 pt-2 pb-1 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                {g.label}
              </div>
              {g.items.map(({ href, label, icon: Icon, badgeKey }) => {
                const active = href === "/" ? location === "/" : location.startsWith(href);
                const badgeValue = badgeKey ? badges?.[badgeKey] : undefined;
                return (
                  <Link
                    key={href}
                    href={href}
                    data-testid={`admin-nav-${label.toLowerCase().replace(/\s/g, "-")}`}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                      active ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="flex-1">{label}</span>
                    {badgeValue ? (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${active ? "bg-white/20" : "bg-orange-500/15 text-orange-700 dark:text-orange-300"}`}>
                        {badgeValue}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
}

export function MobileNav({ badges }: { badges?: BadgeMap }) {
  const [location, setLocation] = useLocation();
  return (
    <div className="md:hidden mb-4">
      <select
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        className="w-full px-3 py-2 text-sm border rounded-lg bg-card"
      >
        {GROUPS.flatMap((g) =>
          g.items.map((it) => {
            const bv = it.badgeKey ? badges?.[it.badgeKey] : undefined;
            return (
              <option key={it.href} value={it.href}>
                {g.label}: {it.label} {bv ? `(${bv})` : ""}
              </option>
            );
          }),
        )}
      </select>
    </div>
  );
}

export function SidebarSearch({ value, onChange, placeholder = "Search…" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative">
      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="pl-9 pr-3 py-2 w-56 text-sm border rounded-lg bg-card focus:outline-none focus:ring-2 focus:ring-primary/20"
      />
    </div>
  );
}
