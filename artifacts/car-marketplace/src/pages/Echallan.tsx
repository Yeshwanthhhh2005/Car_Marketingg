import { useState } from "react";
import { CheckCircle2, AlertCircle, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { vahanApi, paymentsApi } from "@/lib/api";
import { openCashfreeCheckout } from "@/lib/cashfree";

interface Challan {
  challanNumber: string;
  date: string;
  amount: number;
  status: string;
  offence: string;
  location: string | null;
}

export default function Echallan() {
  const { toast } = useToast();
  const [reg, setReg] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "found" | "not_found" | "error">("idle");
  const [challans, setChallans] = useState<Challan[]>([]);
  const [paying, setPaying] = useState<string | null>(null);
  const [paidIds, setPaidIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const handleCheck = async () => {
    const key = reg.replace(/\s/g, "").toUpperCase();
    if (!key) return;
    setStatus("loading");
    setError(null);
    try {
      const res = await vahanApi.echallan(key);
      setChallans(res.data.challans);
      setPaidIds(new Set(res.data.challans.filter((c) => c.status === "paid").map((c) => c.challanNumber)));
      setStatus("found");
    } catch (err) {
      const msg = (err as Error).message ?? "";
      if (msg.toLowerCase().includes("not found")) {
        setStatus("not_found");
      } else if (msg.toLowerCase().includes("unauthorized")) {
        setStatus("error");
        setError("Please log in to check e-challans.");
      } else {
        setStatus("error");
        setError(msg);
      }
    }
  };

  const handlePay = async (challan: Challan) => {
    setPaying(challan.challanNumber);
    try {
      const order = await paymentsApi.createOrder({
        amount: challan.amount,
        purpose: "full_payment",
        returnUrl: `${window.location.origin}/echallan?paid=${challan.challanNumber}`,
      });

      const result = await openCashfreeCheckout({
        provider: order.provider,
        paymentSessionId: order.paymentSessionId,
        mode: (import.meta.env.VITE_CASHFREE_MODE as "sandbox" | "production") ?? "sandbox",
      });

      if (result.status === "success") {
        toast({
          title: "Payment successful",
          description: `Challan ${challan.challanNumber} cleared. NOC will reflect in 24–48 hours.`,
        });
        setPaidIds((prev) => new Set([...prev, challan.challanNumber]));
      } else if (result.status === "cancelled") {
        toast({ title: "Payment cancelled", description: "You closed the checkout before completing payment." });
      } else {
        toast({ title: "Payment failed", description: result.reason, variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Payment failed", description: (err as Error).message, variant: "destructive" });
    } finally {
      setPaying(null);
    }
  };

  const unpaid = challans.filter(c => !paidIds.has(c.challanNumber));
  const paid = challans.filter(c => paidIds.has(c.challanNumber));
  const totalDue = unpaid.reduce((s, c) => s + c.amount, 0);

  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-br from-slate-950 to-rose-950 text-white py-14">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-4 bg-rose-500/20 text-rose-300 border-rose-500/30">e-Challan Portal</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">eChallan Check & Pay</h1>
          <p className="text-slate-300 max-w-xl mx-auto">Check pending traffic challans for any vehicle and pay them instantly online. Get NOC after clearance.</p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <div className="bg-card border rounded-2xl p-6 mb-8">
          <h2 className="font-semibold mb-1">Enter Vehicle Registration Number</h2>
          <p className="text-sm text-muted-foreground mb-4">Format: MH 01 AB 1234</p>
          <div className="flex gap-2">
            <input
              value={reg}
              onChange={e => setReg(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === "Enter" && handleCheck()}
              placeholder="e.g. MH 01 AB 1234"
              className="flex-1 px-4 py-2.5 text-sm font-mono border rounded-lg bg-muted/30 focus:outline-none focus:ring-2 focus:ring-primary/20 uppercase tracking-widest"
            />
            <Button onClick={handleCheck} disabled={!reg.trim() || status === "loading"}>
              {status === "loading" ? "Checking..." : "Check Challans"}
            </Button>
          </div>
        </div>

        {status === "not_found" && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-2xl p-5 text-red-700">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div><p className="font-semibold">No Record Found</p><p className="text-sm mt-1">No vehicle found for <strong>{reg}</strong>.</p></div>
          </div>
        )}

        {status === "error" && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-2xl p-5 text-red-700">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div><p className="font-semibold">Lookup failed</p><p className="text-sm mt-1">{error}</p></div>
          </div>
        )}

        {status === "found" && (
          <div className="space-y-5">
            <div className={`flex items-center gap-4 p-5 rounded-2xl border ${unpaid.length === 0 ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-200"}`}>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${unpaid.length === 0 ? "bg-green-100" : "bg-amber-100"}`}>
                {unpaid.length === 0 ? <CheckCircle2 className="w-6 h-6 text-green-600" /> : <AlertCircle className="w-6 h-6 text-amber-600" />}
              </div>
              <div className="flex-1">
                <p className={`font-semibold ${unpaid.length === 0 ? "text-green-800" : "text-amber-800"}`}>
                  {unpaid.length === 0 ? "No Pending Challans" : `${unpaid.length} Pending Challan${unpaid.length > 1 ? "s" : ""}`}
                </p>
                <p className={`text-sm ${unpaid.length === 0 ? "text-green-600" : "text-amber-600"}`}>
                  {unpaid.length === 0 ? "Your vehicle has no outstanding challans." : `Total Due: ₹${totalDue.toLocaleString()}`}
                </p>
              </div>
            </div>

            {unpaid.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Pending Challans</h3>
                {unpaid.map(c => (
                  <div key={c.challanNumber} className="bg-card border border-amber-200/60 rounded-2xl p-5">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <p className="font-semibold text-sm">{c.offence}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{c.location ?? "—"}</p>
                      </div>
                      <Badge variant="outline" className="text-amber-700 border-amber-300 bg-amber-50 flex-shrink-0">Unpaid</Badge>
                    </div>
                    <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted-foreground mb-4">
                      <span>Challan ID: <strong className="text-foreground">{c.challanNumber}</strong></span>
                      <span>Date: <strong className="text-foreground">{c.date}</strong></span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-bold text-amber-700">₹{c.amount.toLocaleString()}</span>
                      <Button size="sm" onClick={() => handlePay(c)} disabled={paying === c.challanNumber}>
                        <CreditCard className="w-4 h-4 mr-1.5" />
                        {paying === c.challanNumber ? "Processing..." : "Pay Now"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {paid.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Paid Challans</h3>
                {paid.map(c => (
                  <div key={c.challanNumber} className="bg-muted/20 border rounded-2xl p-5 opacity-70">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium text-sm">{c.offence}</p>
                        <p className="text-xs text-muted-foreground">{c.date}</p>
                      </div>
                      <Badge className="bg-green-100 text-green-700 border-green-300 flex-shrink-0">Paid ₹{c.amount}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {challans.length === 0 && (
              <div className="text-center py-10">
                <CheckCircle2 className="w-14 h-14 text-green-400 mx-auto mb-3" />
                <p className="font-semibold text-green-700">All Clear!</p>
                <p className="text-sm text-muted-foreground">No challans found for this vehicle.</p>
              </div>
            )}

            <p className="text-xs text-muted-foreground text-center">Challan data sourced from Parivahan Sewa (MoRTH) via Surepass. For official records visit echallan.parivahan.gov.in</p>
          </div>
        )}
      </div>
    </div>
  );
}
