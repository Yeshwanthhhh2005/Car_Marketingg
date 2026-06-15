import { useState } from "react";
import { Link } from "wouter";
import { TrendingUp, TrendingDown, Minus, CheckCircle2, ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useValuateCar } from "@workspace/api-client-react";
import { vahanApi } from "@/lib/api";

const BRANDS = ["Maruti Suzuki","Hyundai","Tata","Honda","Toyota","BMW","Mercedes-Benz","Audi","Kia","Volkswagen","Jeep","Mahindra"];
const FUEL_TYPES = ["Petrol","Diesel","Electric","CNG","Hybrid"];
const TRANSMISSIONS = ["Manual","Automatic"];
const CITIES = ["Bengaluru","Mumbai","Delhi NCR","Pune","Hyderabad","Chennai","Kolkata","Ahmedabad","Jaipur","Surat"];

interface ValuationResult {
  estimatedValue: number;
  estimatedMin: number;
  estimatedMax: number;
  confidence: number;
  factors: string[];
  marketTrend: "rising" | "stable" | "falling";
}

export default function Valuation() {
  const [reg, setReg] = useState("");
  const [lookupStatus, setLookupStatus] = useState<"idle" | "loading" | "found" | "not_found" | "error">("idle");
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [form, setForm] = useState({ brand: "", model: "", year: "", km: "", fuelType: "", transmission: "", city: "" });
  const [result, setResult] = useState<ValuationResult | null>(null);
  const valuate = useValuateCar();

  const handleLookup = async () => {
    const key = reg.replace(/\s/g, "").toUpperCase();
    if (!key) return;
    setLookupStatus("loading");
    setLookupError(null);
    try {
      const { data } = await vahanApi.rcLookup(key);
      setForm((f) => ({
        ...f,
        brand: data.brand ?? f.brand,
        model: data.model ?? f.model,
        year: data.year ? String(data.year) : f.year,
        fuelType: data.fuelType ?? f.fuelType,
      }));
      setLookupStatus("found");
    } catch (err) {
      const msg = (err as Error).message ?? "";
      if (msg.toLowerCase().includes("not found") || msg.toLowerCase().includes("fixture")) {
        setLookupStatus("not_found");
      } else {
        setLookupStatus("error");
        setLookupError(msg || "Lookup failed. Please fill manually.");
      }
    }
  };

  const handleValuate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.brand || !form.year || !form.km) return;
    const res = (await valuate.mutateAsync({
      data: {
        brand: form.brand,
        model: form.model || form.brand,
        year: Number(form.year),
        kmDriven: Number(form.km),
        fuelType: (form.fuelType || "petrol").toLowerCase() as any,
        transmission: (form.transmission || "manual").toLowerCase() as any,
        city: form.city || "Bengaluru",
      },
    })) as unknown as ValuationResult;
    setResult(res);
    window.scrollTo({ top: 600, behavior: "smooth" });
  };

  const reset = () => {
    setResult(null); setReg(""); setLookupError(null);
    setForm({ brand: "", model: "", year: "", km: "", fuelType: "", transmission: "", city: "" });
    setLookupStatus("idle");
  };

  const trend = result?.marketTrend ?? "stable";
  const TrendIcon = trend === "rising" ? TrendingUp : trend === "falling" ? TrendingDown : Minus;
  const trendColor = trend === "rising" ? "text-green-600" : trend === "falling" ? "text-red-500" : "text-yellow-600";

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-950 to-blue-950 text-white py-14">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-4 bg-green-500/20 text-green-300 border-green-500/30">AI-Powered</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Instant Car Valuation</h1>
          <p className="text-slate-300 max-w-xl mx-auto text-lg">Get an accurate market value for any car in seconds. Powered by real market data across 40+ Indian cities.</p>
          <div className="flex flex-wrap gap-4 justify-center mt-8 text-sm text-slate-400">
            {["Real-time market data", "40+ cities covered", "18,500+ cars analyzed", "Free & instant"].map(t => (
              <div key={t} className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-full px-3 py-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-400" /> {t}
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12 max-w-2xl">
        {/* Reg lookup */}
        <div className="bg-card border rounded-2xl p-6 mb-6">
          <h2 className="font-semibold mb-1">Enter Registration Number</h2>
          <p className="text-sm text-muted-foreground mb-4">We'll auto-fill your car details from VAHAN database</p>
          <div className="flex gap-2">
            <input
              value={reg}
              onChange={e => setReg(e.target.value.toUpperCase())}
              placeholder="e.g. MH 01 AB 1234"
              className="flex-1 px-4 py-2.5 text-sm font-mono border rounded-lg bg-muted/30 focus:outline-none focus:ring-2 focus:ring-primary/20 uppercase"
            />
            <Button onClick={handleLookup} disabled={!reg.trim() || lookupStatus === "loading"}>
              {lookupStatus === "loading" ? "Looking up..." : "Lookup"}
            </Button>
          </div>
          {lookupStatus === "found" && (
            <div className="mt-3 flex items-center gap-2 text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-sm">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> Car found: {form.brand} {form.model} ({form.year}) — details pre-filled below
            </div>
          )}
          {lookupStatus === "not_found" && (
            <p className="mt-3 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">Reg not found in RTO records. Please fill in details manually below.</p>
          )}
          {lookupStatus === "error" && (
            <p className="mt-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{lookupError}</p>
          )}
        </div>

        {/* Car details form */}
        {!result && (
          <form onSubmit={handleValuate} className="bg-card border rounded-2xl p-6 space-y-4">
            <h2 className="font-semibold">Car Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Brand *</label>
                <select value={form.brand} onChange={e => setForm(f => ({ ...f, brand: e.target.value }))} required className="w-full px-3 py-2 text-sm border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="">Select Brand</option>
                  {BRANDS.map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Model *</label>
                <input value={form.model} onChange={e => setForm(f => ({ ...f, model: e.target.value }))} required placeholder="e.g. Swift, Creta" className="w-full px-3 py-2 text-sm border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Year *</label>
                <input type="number" value={form.year} onChange={e => setForm(f => ({ ...f, year: e.target.value }))} required min={2000} max={new Date().getFullYear()} placeholder="e.g. 2020" className="w-full px-3 py-2 text-sm border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">KM Driven *</label>
                <input type="number" value={form.km} onChange={e => setForm(f => ({ ...f, km: e.target.value }))} required min={0} placeholder="e.g. 45000" className="w-full px-3 py-2 text-sm border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Fuel Type</label>
                <select value={form.fuelType} onChange={e => setForm(f => ({ ...f, fuelType: e.target.value }))} className="w-full px-3 py-2 text-sm border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="">Select</option>
                  {FUEL_TYPES.map(f => <option key={f}>{f}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Transmission</label>
                <select value={form.transmission} onChange={e => setForm(f => ({ ...f, transmission: e.target.value }))} className="w-full px-3 py-2 text-sm border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="">Select</option>
                  {TRANSMISSIONS.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium mb-1.5 block">City</label>
                <select value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} className="w-full px-3 py-2 text-sm border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="">Select City</option>
                  {CITIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={valuate.isPending}>
              {valuate.isPending ? "Calculating..." : "Get Free Valuation"}
            </Button>
          </form>
        )}

        {/* Valuation result */}
        {result && (
          <div className="space-y-5">
            <div className="bg-card border-2 border-primary/30 rounded-2xl p-6 text-center">
              <p className="text-sm text-muted-foreground mb-2">Estimated Market Value</p>
              <div className="text-5xl font-bold text-primary mb-1">₹{(result.estimatedValue / 100000).toFixed(1)}L</div>
              <p className="text-sm text-muted-foreground mb-4">
                Range: ₹{(result.estimatedMin / 100000).toFixed(1)}L – ₹{(result.estimatedMax / 100000).toFixed(1)}L
                <span className="text-xs ml-2 px-2 py-0.5 bg-muted rounded-full">{Math.round(result.confidence * 100)}% confidence</span>
              </p>
              <div className={`inline-flex items-center gap-1.5 text-sm font-medium ${trendColor} px-3 py-1.5 rounded-full bg-muted`}>
                <TrendIcon className="w-4 h-4" /> Market is {trend}
              </div>
            </div>

            <div className="bg-muted/30 border rounded-2xl p-5">
              <h3 className="font-semibold mb-3 text-sm">Factors considered</h3>
              <ul className="space-y-2">
                {result.factors.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/sell" className="flex-1"><Button className="w-full" size="lg">Sell at This Price <ArrowRight className="w-4 h-4 ml-1" /></Button></Link>
              <Button variant="outline" size="lg" onClick={reset} className="flex-1"><RotateCcw className="w-4 h-4 mr-2" /> Check Another Car</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
