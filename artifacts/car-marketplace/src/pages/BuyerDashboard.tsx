import { useState } from "react";
import { Link } from "wouter";
import { useGetBuyerDashboardSummary, useListFavorites, useListTestDrives } from "@workspace/api-client-react";
import { Heart, Calendar, Car, Bell, Settings, LogOut, ChevronRight, Shield, Fuel, Gauge, MapPin, Clock, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const SIDEBAR_ITEMS = [
  { key: "overview", label: "Overview", icon: Car },
  { key: "favorites", label: "Saved Cars", icon: Heart },
  { key: "testdrives", label: "Test Drives", icon: Calendar },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "settings", label: "Settings", icon: Settings },
];

export default function BuyerDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const { data: summary, isLoading: loadingSummary } = useGetBuyerDashboardSummary();
  const { data: favorites, isLoading: loadingFavorites } = useListFavorites({
    query: { enabled: activeTab === "favorites" },
  });
  const { data: testDrives, isLoading: loadingTestDrives } = useListTestDrives({
    query: { enabled: activeTab === "testdrives" },
  });

  const user = { name: "Rohan Mehta", email: "rohan@example.com", avatar: "https://i.pravatar.cc/150?img=1" };

  const stats = [
    { label: "Saved Cars", value: summary?.savedCarsCount ?? 0, icon: Heart, color: "text-red-500", bg: "bg-red-50 dark:bg-red-950/30" },
    { label: "Test Drives", value: summary?.testDrivesCount ?? 0, icon: Calendar, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-950/30" },
    { label: "Enquiries", value: summary?.enquiriesCount ?? 0, icon: Car, color: "text-green-500", bg: "bg-green-50 dark:bg-green-950/30" },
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
                    <Badge className="text-xs mt-1">Buyer</Badge>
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
                <div>
                  <h1 className="text-2xl font-bold mb-1">Good morning, {user.name.split(" ")[0]}! 👋</h1>
                  <p className="text-muted-foreground">Here's your activity on AutoPrime</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {stats.map(({ label, value, icon: Icon, color, bg }) => (
                    <div key={label} className="bg-card border rounded-2xl p-5 flex items-center gap-4">
                      <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center`}>
                        <Icon className={`w-6 h-6 ${color}`} />
                      </div>
                      <div>
                        <div className="text-2xl font-bold">{loadingSummary ? <Skeleton className="h-7 w-12" /> : value}</div>
                        <div className="text-sm text-muted-foreground">{label}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-card border rounded-2xl p-5">
                  <h2 className="font-semibold mb-4">Recent Activity</h2>
                  <div className="space-y-3">
                    {[
                      { text: "You saved 2022 BMW 3 Series", time: "2 hours ago", icon: Heart },
                      { text: "Test drive booked for Hyundai Creta", time: "Yesterday", icon: Calendar },
                      { text: "You enquired about Tata Nexon EV", time: "3 days ago", icon: Car },
                    ].map(({ text, time, icon: Icon }) => (
                      <div key={text} className="flex items-center gap-3 py-2 border-b last:border-0">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                          <Icon className="w-4 h-4 text-primary" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm">{text}</p>
                          <p className="text-xs text-muted-foreground">{time}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-primary to-blue-600 text-white rounded-2xl p-6">
                  <h2 className="font-bold text-lg mb-2">Looking to finance your next car?</h2>
                  <p className="text-primary-foreground/80 text-sm mb-4">Get pre-approved in 20 minutes from 8+ partner banks</p>
                  <Link href="/financing"><Button variant="secondary" size="sm">Explore Financing <ChevronRight className="w-4 h-4 ml-1" /></Button></Link>
                </div>
              </div>
            )}

            {activeTab === "favorites" && (
              <div>
                <h1 className="text-2xl font-bold mb-6">Saved Cars</h1>
                {loadingFavorites ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[0, 1, 2].map(i => <Skeleton key={i} className="h-40 rounded-2xl" />)}
                  </div>
                ) : (favorites ?? []).length === 0 ? (
                  <div className="text-center py-20 bg-card border rounded-2xl">
                    <Heart className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                    <h3 className="font-semibold mb-1">No saved cars yet</h3>
                    <p className="text-muted-foreground text-sm mb-4">Save cars you love to compare them later</p>
                    <Link href="/cars"><Button size="sm">Browse Cars</Button></Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(favorites ?? []).map((fav: any) => (
                      <Link key={fav.id} href={`/cars/${fav.car?.id}`} className="flex gap-3 bg-card border rounded-2xl overflow-hidden hover:shadow-md transition-shadow group" data-testid={`card-fav-${fav.id}`}>
                        <div className="w-32 flex-shrink-0 overflow-hidden bg-muted">
                          {fav.car?.images?.[0] && <img src={fav.car.images[0]} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />}
                        </div>
                        <div className="p-3 flex-1">
                          <h4 className="font-medium text-sm line-clamp-1">{fav.car?.title}</h4>
                          <p className="text-primary font-bold text-sm mt-1">₹{((fav.car?.price ?? 0) / 100000).toFixed(1)}L</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                            <Gauge className="w-3 h-3" />{fav.car?.kmDriven?.toLocaleString()} km
                            <MapPin className="w-3 h-3 ml-1" />{fav.car?.city}
                          </div>
                          {fav.car?.isCertified && <Badge className="text-xs mt-2"><Shield className="w-3 h-3 mr-1" />Certified</Badge>}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "testdrives" && (
              <div>
                <h1 className="text-2xl font-bold mb-6">Test Drives</h1>
                {loadingTestDrives ? (
                  <div className="space-y-3">{[0, 1].map(i => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
                ) : (testDrives ?? []).length === 0 ? (
                  <div className="text-center py-20 bg-card border rounded-2xl">
                    <Calendar className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                    <h3 className="font-semibold mb-1">No test drives booked</h3>
                    <p className="text-muted-foreground text-sm mb-4">Book a test drive for any car you like</p>
                    <Link href="/cars"><Button size="sm">Browse Cars</Button></Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {(testDrives ?? []).map((td: any) => (
                      <div key={td.id} className="bg-card border rounded-2xl p-5 flex items-center gap-4" data-testid={`card-td-${td.id}`}>
                        <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Car className="w-8 h-8 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold">Car #{td.carId}</h4>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{td.scheduledDate}</span>
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{td.scheduledTime}</span>
                          </div>
                        </div>
                        <Badge variant={td.status === "confirmed" ? "default" : td.status === "cancelled" ? "destructive" : "secondary"} className="capitalize">
                          {td.status === "confirmed" ? <CheckCircle2 className="w-3 h-3 mr-1" /> : td.status === "cancelled" ? <XCircle className="w-3 h-3 mr-1" /> : null}
                          {td.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "notifications" && (
              <div>
                <h1 className="text-2xl font-bold mb-6">Notifications</h1>
                <div className="space-y-3">
                  {[
                    { title: "Price Drop Alert!", desc: "BMW 3 Series you saved dropped by ₹1.2L", time: "30m ago", unread: true },
                    { title: "Test Drive Confirmed", desc: "Your test drive for Hyundai Creta is confirmed for tomorrow 10AM", time: "2h ago", unread: true },
                    { title: "New Cars in Your Budget", desc: "12 new cars added in your ₹5L–10L budget range", time: "1d ago", unread: false },
                  ].map(({ title, desc, time, unread }) => (
                    <div key={title} className={`bg-card border rounded-xl p-4 ${unread ? "border-primary/30 bg-primary/5" : ""}`}>
                      <div className="flex items-start gap-3">
                        {unread && <div className="w-2 h-2 bg-primary rounded-full mt-1.5 flex-shrink-0" />}
                        <div className="flex-1">
                          <p className="font-medium text-sm">{title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                        </div>
                        <span className="text-xs text-muted-foreground flex-shrink-0">{time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "settings" && (
              <div>
                <h1 className="text-2xl font-bold mb-6">Settings</h1>
                <div className="bg-card border rounded-2xl divide-y">
                  {[
                    ["Edit Profile", "Update your personal information"],
                    ["Change Password", "Update your login credentials"],
                    ["Notification Preferences", "Choose what updates you receive"],
                    ["Linked Accounts", "Manage social logins"],
                    ["Privacy Settings", "Control your data"],
                    ["Delete Account", "Permanently delete your account"],
                  ].map(([label, desc]) => (
                    <button key={label} className="w-full flex items-center justify-between p-5 hover:bg-muted/50 transition-colors text-left group" data-testid={`setting-${label.toLowerCase().replace(/ /g, "-")}`}>
                      <div>
                        <p className={`text-sm font-medium ${label === "Delete Account" ? "text-destructive" : ""}`}>{label}</p>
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
