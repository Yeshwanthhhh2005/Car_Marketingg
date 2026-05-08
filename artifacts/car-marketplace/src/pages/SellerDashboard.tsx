import { useState } from "react";
import { Link } from "wouter";
import { useGetSellerDashboardSummary, useListMyListings } from "@workspace/api-client-react";
import { Car, DollarSign, TrendingUp, Eye, Settings, LogOut, ChevronRight, Plus, Calendar, Shield, BarChart2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const SIDEBAR_ITEMS = [
  { key: "overview", label: "Overview", icon: BarChart2 },
  { key: "listings", label: "My Listings", icon: Car },
  { key: "earnings", label: "Earnings", icon: DollarSign },
  { key: "analytics", label: "Analytics", icon: TrendingUp },
  { key: "settings", label: "Settings", icon: Settings },
];

const MONTHLY_DATA = [
  { month: "Jul", views: 420, enquiries: 28 },
  { month: "Aug", views: 580, enquiries: 41 },
  { month: "Sep", views: 490, enquiries: 33 },
  { month: "Oct", views: 720, enquiries: 52 },
  { month: "Nov", views: 830, enquiries: 67 },
  { month: "Dec", views: 960, enquiries: 71 },
];

export default function SellerDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const { data: summary, isLoading: loadingSummary } = useGetSellerDashboardSummary();
  const { data: listings, isLoading: loadingListings } = useListMyListings({
    query: { enabled: activeTab === "listings" },
  });

  const user = { name: "Priya Sharma", email: "priya@example.com", avatar: "https://i.pravatar.cc/150?img=3" };

  const stats = [
    { label: "Listed Cars", value: summary?.listedCarsCount ?? 0, icon: Car, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-950/30" },
    { label: "Total Earnings", value: `₹${((summary?.totalEarnings ?? 0) / 100000).toFixed(1)}L`, icon: DollarSign, color: "text-green-500", bg: "bg-green-50 dark:bg-green-950/30" },
    { label: "Total Views", value: summary?.totalViews?.toLocaleString() ?? "0", icon: Eye, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-950/30" },
    { label: "Pending", value: summary?.pendingListingsCount ?? 0, icon: Calendar, color: "text-orange-500", bg: "bg-orange-50 dark:bg-orange-950/30" },
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className="w-64 flex-shrink-0 hidden md:block">
            <div className="bg-card border rounded-2xl overflow-hidden sticky top-20">
              <div className="p-5 bg-gradient-to-br from-primary/10 to-background border-b">
                <div className="flex items-center gap-3">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={user.avatar} />
                    <AvatarFallback>{user.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold">{user.name}</div>
                    <div className="text-xs text-muted-foreground">{user.email}</div>
                    <Badge className="text-xs mt-1 bg-green-500/10 text-green-600 border-green-500/20">Verified Seller</Badge>
                  </div>
                </div>
              </div>
              <nav className="p-2">
                {SIDEBAR_ITEMS.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${activeTab === key ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground hover:text-foreground"}`}
                    data-testid={`nav-${key}`}
                  >
                    <Icon className="w-4 h-4" /> {label}
                  </button>
                ))}
                <div className="border-t mt-2 pt-2">
                  <Link href="/login">
                    <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </Link>
                </div>
              </nav>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold mb-1">Seller Dashboard</h1>
                    <p className="text-muted-foreground">Track your listings and earnings</p>
                  </div>
                  <Link href="/sell">
                    <Button size="sm" className="flex items-center gap-2" data-testid="button-add-listing">
                      <Plus className="w-4 h-4" /> Add Listing
                    </Button>
                  </Link>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {stats.map(({ label, value, icon: Icon, color, bg }) => (
                    <div key={label} className="bg-card border rounded-2xl p-5">
                      <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
                        <Icon className={`w-5 h-5 ${color}`} />
                      </div>
                      <div className="text-2xl font-bold">{loadingSummary ? <Skeleton className="h-7 w-16" /> : value}</div>
                      <div className="text-xs text-muted-foreground mt-1">{label}</div>
                    </div>
                  ))}
                </div>

                <div className="bg-card border rounded-2xl p-5">
                  <h2 className="font-semibold mb-4">Monthly Performance</h2>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={MONTHLY_DATA}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" className="text-muted-foreground" tick={{ fontSize: 12 }} />
                      <YAxis className="text-muted-foreground" tick={{ fontSize: 12 }} />
                      <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
                      <Bar dataKey="views" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Views" />
                      <Bar dataKey="enquiries" fill="hsl(var(--primary) / 0.4)" radius={[4, 4, 0, 0]} name="Enquiries" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {activeTab === "listings" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-2xl font-bold">My Listings</h1>
                  <Link href="/sell"><Button size="sm"><Plus className="w-4 h-4 mr-1" /> Add New</Button></Link>
                </div>
                {loadingListings ? (
                  <div className="space-y-4">{[0, 1, 2].map(i => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
                ) : (listings ?? []).length === 0 ? (
                  <div className="text-center py-20 bg-card border rounded-2xl">
                    <Car className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                    <h3 className="font-semibold mb-1">No listings yet</h3>
                    <p className="text-muted-foreground text-sm mb-4">List your car and reach thousands of buyers</p>
                    <Link href="/sell"><Button size="sm">Sell Your Car</Button></Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {(listings ?? []).map((listing: any) => (
                      <div key={listing.id} className="bg-card border rounded-2xl p-5 flex items-center gap-4" data-testid={`card-listing-${listing.id}`}>
                        <div className="w-16 h-16 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
                          <Car className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold">{listing.brand} {listing.model} ({listing.year})</h4>
                          <p className="text-sm text-primary font-medium">Asking ₹{((listing.askingPrice ?? 0) / 100000).toFixed(1)}L</p>
                          <p className="text-xs text-muted-foreground mt-0.5">Listed {new Date(listing.createdAt).toLocaleDateString()}</p>
                        </div>
                        <Badge
                          variant={listing.status === "sold" ? "default" : listing.status === "cancelled" ? "destructive" : "secondary"}
                          className="capitalize"
                        >
                          {listing.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "earnings" && (
              <div>
                <h1 className="text-2xl font-bold mb-6">Earnings</h1>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  {[
                    ["This Month", "₹0", "No cars sold this month"],
                    ["Total Lifetime", `₹${((summary?.totalEarnings ?? 0) / 100000).toFixed(1)}L`, "Since you joined"],
                    ["Pending Payouts", "₹0", "Being processed"],
                  ].map(([label, value, desc]) => (
                    <div key={label} className="bg-card border rounded-2xl p-5 text-center">
                      <div className="text-2xl font-bold text-primary mb-1">{value}</div>
                      <div className="font-medium text-sm mb-1">{label}</div>
                      <div className="text-xs text-muted-foreground">{desc}</div>
                    </div>
                  ))}
                </div>
                <div className="bg-card border rounded-2xl p-5">
                  <h3 className="font-semibold mb-4">Transaction History</h3>
                  <div className="text-center py-8 text-muted-foreground">
                    <DollarSign className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No transactions yet</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "analytics" && (
              <div>
                <h1 className="text-2xl font-bold mb-6">Analytics</h1>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {[
                    ["Profile Views", "1,284", "+12% this month"],
                    ["Enquiry Rate", "7.2%", "Above average"],
                    ["Avg. Time to Sell", "18 days", "Industry avg: 25 days"],
                    ["Response Rate", "94%", "Excellent"],
                  ].map(([label, value, sub]) => (
                    <div key={label} className="bg-card border rounded-2xl p-5">
                      <div className="text-sm text-muted-foreground mb-1">{label}</div>
                      <div className="text-2xl font-bold">{value}</div>
                      <div className="text-xs text-green-500 mt-1">{sub}</div>
                    </div>
                  ))}
                </div>
                <div className="bg-card border rounded-2xl p-5">
                  <h3 className="font-semibold mb-4">Listing Views Over Time</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={MONTHLY_DATA}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
                      <Bar dataKey="views" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {activeTab === "settings" && (
              <div>
                <h1 className="text-2xl font-bold mb-6">Settings</h1>
                <div className="bg-card border rounded-2xl divide-y">
                  {[
                    ["Business Profile", "Manage your seller profile and documents"],
                    ["Bank Account", "Add or update your payout account"],
                    ["Notification Settings", "Choose your alert preferences"],
                    ["Privacy Settings", "Control your listing visibility"],
                  ].map(([label, desc]) => (
                    <button key={label} className="w-full flex items-center justify-between p-5 hover:bg-muted/50 transition-colors text-left group">
                      <div>
                        <p className="text-sm font-medium">{label}</p>
                        <p className="text-xs text-muted-foreground">{desc}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                    </button>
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
