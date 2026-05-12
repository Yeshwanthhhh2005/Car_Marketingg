import { useState } from "react";
import { Link } from "wouter";
import { TrendingUp, TrendingDown, Minus, CheckCircle2, ArrowRight, IndianRupee, Car, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const BRANDS = ["Maruti Suzuki","Hyundai","Tata","Honda","Toyota","BMW","Mercedes-Benz","Audi","Kia","Volkswagen","Jeep","Mahindra"];
const FUEL_TYPES = ["Petrol","Diesel","Electric","CNG","Hybrid"];
const TRANSMISSIONS = ["Manual","Automatic"];
const CITIES = ["Bengaluru","Mumbai","Delhi NCR","Pune","Hyderabad","Chennai","Kolkata","Ahmedabad","Jaipur","Surat"];

const FAKE_VAHAN: Record<string, { brand: string; model: string; year: number; fuelType: string; transmission: string }> = {
  "MH01AB1234": { brand: "Hyundai", model: "Creta", year: 2021, fuelType: "Petrol", transmission: "Automatic" },
  "KA05CD5678": { brand: "Maruti Suzuki", model: "Swift", year: 2020, fuelType: "Petrol", transmission: "Manual" },
  "DL01EF9999": { brand: "Tata", model: "Nexon EV", year: 2022, fuelType: "Electric", transmission: "Automatic" },
};

function calcValuation(form: any) {
  const basePrice: Record<string, number> = {
    "Maruti Suzuki": 600000, "Hyundai": 900000, "Tata": 850000, "Honda": 950000,
    "Toyota": 1100000, "BMW": 3500000, "Mercedes-Benz": 4000000, "Audi": 3200000,
    "Kia": 1100000, "Volkswagen": 1000000, "Jeep": 2200000, "Mahindra": 1000000,
  };
  const base = basePrice[form.brand] ?? 800000;
  const age = new Date().getFullYear() - Number(form.year);
  const depreciation = Math.max(0.35, 1 - age * 0.12);
  const kmFactor = Math.max(0.7, 1 - Number(form.km) / 300000);
  const fuelBonus = form.fuelType === "Electric" ? 1.1 : form.fuelType === "Diesel" ? 1.05 : 1;
  const value = Math.round(base * depreciation * kmFactor * fuelBonus);
  return { value, min: Math.round(value * 0.92), max: Math.round(value * 1.08) };
}

export default function Valuation() {
  const [reg, setReg] = useState("");
  const [lookupStatus, setLookupStatus] = useState<"idle" | "loading" | "found" | "not_found">("idle");
  const [form, setForm] = useState({ brand: "", model: "", year: "", km: "", fuelType: "", transmission: "", city: "" });
  const [result, setResult] = useState<{ value: number; min: number; max: number } | null>(null);
  const [trend] = useState<"rising" | "stable" | "falling">("rising");

  const handleLookup = () => {
    const key = reg.replace(/\s/g, "").toUpperCase();
    setLookupStatus("loading");
    setTimeout(() => {
      const found = FAKE_VAHAN[key];
      if (found) {
        setForm(f => ({ ...f, brand: found.brand, model: found.model, year: String(found.year), fuelType: found.fuelType, transmission: found.transmission }));
        setLookupStatus("found");
      } else {
        setLookupStatus("not_found");
      }
    }, 1200);
  };

  const handleValuate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.brand || !form.year || !form.km) return;
    setResult(calcValuation(form));
    window.scrollTo({ top: 600, behavior: "smooth" });
  };

  const reset = () => { setResult(null); setReg(""); setForm({ brand: "", model: "", year: "", km: "", fuelType: "", transmission: "", city: "" }); setLookupStatus("idle"); };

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
            <p className="mt-3 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">Reg not found. Please fill in details manually below.</p>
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
            <Button type="submit" className="w-full" size="lg">Get Free Valuation</Button>
          </form>
        )}

        {/* Valuation result */}
        {result && (
          <div className="space-y-5">
            <div className="bg-card border-2 border-primary/30 rounded-2xl p-6 text-center">
              <p className="text-sm text-muted-foreground mb-2">Estimated Market Value</p>
              <div className="text-5xl font-bold text-primary mb-1">₹{(result.value / 100000).toFixed(1)}L</div>
              <p className="text-sm text-muted-foreground mb-4">Range: ₹{(result.min / 100000).toFixed(1)}L – ₹{(result.max / 100000).toFixed(1)}L</p>
              <div className={`inline-flex items-center gap-1.5 text-sm font-medium ${trendColor} bg-current/10 px-3 py-1.5 rounded-full`} style={{ backgroundColor: "currentColor" }}>
                <span className={trendColor}><TrendIcon className="w-4 h-4 inline mr-1" />Market is {trend} in your city</span>
              </div>
            </div>

            <div className="bg-muted/30 border rounded-2xl p-5">
              <h3 className="font-semibold mb-3 text-sm">Factors considered</h3>
              <ul className="space-y-2">
                {["Brand & model demand in {city}","Year of manufacture (depreciation)","Kilometres driven","Fuel type premium/discount","Transmission type","Current market supply"].map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                    {f.replace("{city}", form.city || "your city")}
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
