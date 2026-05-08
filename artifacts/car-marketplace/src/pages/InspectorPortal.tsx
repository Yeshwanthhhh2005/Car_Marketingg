import { useState } from "react";
import { useListInspections, useSubmitInspectionReport } from "@workspace/api-client-react";
import { Shield, Car, CheckCircle2, Clock, AlertCircle, MapPin, Calendar, ChevronRight, Camera, FileText, Star, BarChart2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";

const SIDEBAR_ITEMS = [
  { key: "overview", label: "Overview", icon: BarChart2 },
  { key: "pending", label: "Pending", icon: Clock },
  { key: "completed", label: "Completed", icon: CheckCircle2 },
  { key: "report", label: "Submit Report", icon: FileText },
];

const INSPECTION_CATEGORIES = [
  { name: "Engine & Drivetrain", items: ["Engine noise", "Oil leaks", "Coolant level", "Transmission", "Drive shafts"] },
  { name: "Exterior", items: ["Body panels", "Paint condition", "Dents/scratches", "Glass", "Mirrors"] },
  { name: "Interior", items: ["Seats", "Dashboard", "A/C", "Infotainment", "Odometer"] },
  { name: "Electrical", items: ["Lights", "Battery", "Wipers", "Power windows", "Sensors"] },
  { name: "Tyres & Brakes", items: ["Tyre tread", "Tyre pressure", "Brake pads", "Brake discs", "Parking brake"] },
  { name: "Documentation", items: ["RC book", "Insurance", "PUC", "Service history", "Invoice"] },
];

export default function InspectorPortal() {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedCar, setSelectedCar] = useState<number | null>(null);
  const [scores, setScores] = useState<Record<string, Record<string, string>>>({});
  const [notes, setNotes] = useState("");
  const { toast } = useToast();

  const { data: allInspections, isLoading } = useListInspections({});
  const submitReport = useSubmitInspectionReport();

  const pendingInspections = allInspections?.filter(i => i.status === "pending" || i.status === "scheduled") ?? [];
  const completedInspections = allInspections?.filter(i => i.status === "completed") ?? [];

  const setItemScore = (category: string, item: string, value: string) => {
    setScores(prev => ({ ...prev, [category]: { ...(prev[category] ?? {}), [item]: value } }));
  };

  const getOverallScore = () => {
    const allItems = INSPECTION_CATEGORIES.flatMap(c => c.items.map(item => scores[c.name]?.[item]));
    const rated = allItems.filter(v => v);
    if (rated.length === 0) return 0;
    const points = rated.reduce((sum, v) => sum + (v === "good" ? 10 : v === "fair" ? 5 : 0), 0);
    return Math.round((points / (rated.length * 10)) * 100);
  };

  const handleSubmitReport = () => {
    if (!selectedCar) {
      toast({ title: "Please select a car", variant: "destructive" });
      return;
    }
    const sections = INSPECTION_CATEGORIES.map(cat => ({
      name: cat.name,
      score: cat.items.reduce((s, item) => s + (scores[cat.name]?.[item] === "good" ? 10 : scores[cat.name]?.[item] === "fair" ? 5 : 0), 0),
      maxScore: cat.items.length * 10,
      items: cat.items.map(item => ({ name: item, status: scores[cat.name]?.[item] ?? "not_checked" })),
    }));
    const overallScore = getOverallScore();
    submitReport.mutate(
      { carId: selectedCar, data: { overallScore, totalPoints: 200, inspectorName: "Arjun Singh", inspectedAt: new Date().toISOString().split("T")[0], notes, sections } },
      {
        onSuccess: () => { toast({ title: "Report submitted!", description: "Inspection report saved successfully." }); setActiveTab("completed"); },
        onError: () => toast({ title: "Submission failed", variant: "destructive" }),
      }
    );
  };

  const inspector = { name: "Arjun Singh", avatar: "https://i.pravatar.cc/150?img=4", badge: "Senior Inspector", rating: 4.9 };

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className="w-64 flex-shrink-0 hidden md:block">
            <div className="bg-card border rounded-2xl overflow-hidden sticky top-20">
              <div className="p-5 bg-gradient-to-br from-slate-900 to-slate-800 text-white">
                <div className="flex items-center gap-3 mb-3">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={inspector.avatar} />
                    <AvatarFallback>{inspector.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold">{inspector.name}</div>
                    <div className="text-xs text-slate-400">{inspector.badge}</div>
                    <div className="flex items-center gap-1 text-xs text-yellow-400 mt-0.5">
                      <Star className="w-3 h-3 fill-yellow-400" /> {inspector.rating}
                    </div>
                  </div>
                </div>
              </div>
              <nav className="p-2">
                {SIDEBAR_ITEMS.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${activeTab === key ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground hover:text-foreground"}`}
                    data-testid={`inspector-nav-${key}`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                    {key === "pending" && pendingInspections.length > 0 && (
                      <Badge className="ml-auto text-xs h-5 min-w-5 justify-center p-0">{pendingInspections.length}</Badge>
                    )}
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
                  <h1 className="text-2xl font-bold mb-1">Inspector Portal</h1>
                  <p className="text-muted-foreground">Manage your assigned car inspections</p>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: "Today's Jobs", value: "3", icon: Calendar, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-950/30" },
                    { label: "Total Done", value: "142", icon: CheckCircle2, color: "text-green-500", bg: "bg-green-50 dark:bg-green-950/30" },
                    { label: "Avg Score Given", value: "87", icon: Star, color: "text-yellow-500", bg: "bg-yellow-50 dark:bg-yellow-950/30" },
                    { label: "Pending", value: pendingInspections.length.toString(), icon: AlertCircle, color: "text-orange-500", bg: "bg-orange-50 dark:bg-orange-950/30" },
                  ].map(({ label, value, icon: Icon, color, bg }) => (
                    <div key={label} className="bg-card border rounded-2xl p-5 flex items-center gap-3">
                      <div className={`w-11 h-11 ${bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                        <Icon className={`w-5 h-5 ${color}`} />
                      </div>
                      <div>
                        <div className="text-2xl font-bold">{value}</div>
                        <div className="text-xs text-muted-foreground">{label}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-card border rounded-2xl p-5">
                  <h2 className="font-semibold mb-4">Today's Schedule</h2>
                  {isLoading ? (
                    <div className="space-y-3">{[0, 1, 2].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
                  ) : (allInspections ?? []).slice(0, 5).map(insp => (
                    <div key={insp.id} className="flex items-center gap-4 py-3 border-b last:border-0" data-testid={`card-insp-${insp.id}`}>
                      <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Car className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">Car #{insp.carId}</p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{insp.scheduledDate}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{insp.scheduledTime ?? "TBD"}</span>
                        </div>
                      </div>
                      <Badge variant={insp.status === "completed" ? "default" : insp.status === "scheduled" ? "secondary" : "outline"} className="capitalize text-xs">{insp.status}</Badge>
                      <button onClick={() => { setSelectedCar(insp.carId ?? null); setActiveTab("report"); }} className="p-1.5 rounded-lg hover:bg-muted transition-colors" data-testid={`button-start-insp-${insp.id}`}>
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "pending" && (
              <div>
                <h1 className="text-2xl font-bold mb-6">Pending Inspections</h1>
                {isLoading ? (
                  <div className="space-y-3">{[0, 1, 2].map(i => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
                ) : pendingInspections.length === 0 ? (
                  <div className="text-center py-20 bg-card border rounded-2xl">
                    <Clock className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                    <h3 className="font-semibold">No pending inspections</h3>
                    <p className="text-muted-foreground text-sm mt-1">You're all caught up!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingInspections.map(insp => (
                      <div key={insp.id} className="bg-card border rounded-2xl p-5" data-testid={`card-pending-${insp.id}`}>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="w-14 h-14 bg-orange-50 dark:bg-orange-950/30 rounded-xl flex items-center justify-center flex-shrink-0">
                              <Car className="w-7 h-7 text-orange-500" />
                            </div>
                            <div>
                              <h3 className="font-semibold">Car #{insp.carId}</h3>
                              <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{insp.scheduledDate}</span>
                                {insp.address && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{insp.address}</span>}
                              </div>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => { setSelectedCar(insp.carId ?? null); setActiveTab("report"); }}
                            data-testid={`button-start-${insp.id}`}
                          >
                            Start Inspection
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "completed" && (
              <div>
                <h1 className="text-2xl font-bold mb-6">Completed Inspections</h1>
                {completedInspections.length === 0 ? (
                  <div className="text-center py-20 bg-card border rounded-2xl">
                    <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                    <h3 className="font-semibold">No completed inspections yet</h3>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {completedInspections.map(insp => (
                      <div key={insp.id} className="bg-card border rounded-2xl p-5 flex items-center gap-4" data-testid={`card-done-${insp.id}`}>
                        <div className="w-12 h-12 bg-green-50 dark:bg-green-950/30 rounded-xl flex items-center justify-center flex-shrink-0">
                          <CheckCircle2 className="w-6 h-6 text-green-500" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold">Car #{insp.carId}</h4>
                          <p className="text-xs text-muted-foreground">Completed {insp.scheduledDate}</p>
                        </div>
                        {insp.overallScore && (
                          <div className="text-right">
                            <div className="text-xl font-bold text-primary">{insp.overallScore}/100</div>
                            <div className="text-xs text-muted-foreground">Score</div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "report" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-2xl font-bold">Submit Inspection Report</h1>
                  {selectedCar && (
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground">Overall Score:</span>
                      <div className="text-2xl font-bold text-primary">{getOverallScore()}/100</div>
                    </div>
                  )}
                </div>

                <div className="bg-card border rounded-2xl p-5 mb-5">
                  <label className="text-sm font-medium mb-2 block">Select Car to Inspect</label>
                  <select
                    value={selectedCar ?? ""}
                    onChange={e => setSelectedCar(Number(e.target.value) || null)}
                    className="w-full border rounded-xl px-4 py-3 bg-background text-sm"
                    data-testid="select-car-to-inspect"
                  >
                    <option value="">-- Choose a car --</option>
                    {(allInspections ?? []).map(insp => (
                      <option key={insp.id} value={insp.carId ?? ""}>Car #{insp.carId} — {insp.scheduledDate}</option>
                    ))}
                  </select>
                </div>

                {INSPECTION_CATEGORIES.map(category => (
                  <div key={category.name} className="bg-card border rounded-2xl p-5 mb-4">
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <Shield className="w-4 h-4 text-primary" /> {category.name}
                    </h3>
                    <div className="space-y-3">
                      {category.items.map(item => (
                        <div key={item} className="flex items-center justify-between">
                          <span className="text-sm">{item}</span>
                          <div className="flex gap-2">
                            {["good", "fair", "poor"].map(status => (
                              <button
                                key={status}
                                onClick={() => setItemScore(category.name, item, status)}
                                className={`px-3 py-1 text-xs rounded-full border font-medium transition-colors ${scores[category.name]?.[item] === status
                                  ? status === "good" ? "bg-green-500 text-white border-green-500"
                                    : status === "fair" ? "bg-yellow-500 text-white border-yellow-500"
                                      : "bg-red-500 text-white border-red-500"
                                  : "border-muted-foreground/20 text-muted-foreground hover:bg-muted"}`}
                                data-testid={`button-score-${category.name}-${item}-${status}`}
                              >
                                {status}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                <div className="bg-card border rounded-2xl p-5 mb-5">
                  <h3 className="font-semibold mb-3">Inspector Notes</h3>
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Additional observations, issues found, recommendations..."
                    rows={4}
                    className="w-full border rounded-xl px-4 py-3 bg-background text-sm resize-none"
                    data-testid="textarea-notes"
                  />
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setActiveTab("pending")}>Cancel</Button>
                  <Button
                    className="flex-1"
                    onClick={handleSubmitReport}
                    disabled={!selectedCar || submitReport.isPending}
                    data-testid="button-submit-report"
                  >
                    {submitReport.isPending ? "Submitting..." : "Submit Report"}
                    <FileText className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
