import { useState } from "react";
import { Link } from "wouter";
import { useListCars } from "@workspace/api-client-react";
import { X, Plus, Shield, ShieldCheck, CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const MAX_COMPARE = 3;

const SPEC_ROWS = [
  { key: "price",        label: "Price",            fmt: (v: any) => v ? `₹${(v / 100000).toFixed(1)}L` : "—" },
  { key: "year",         label: "Year",             fmt: (v: any) => v ?? "—" },
  { key: "kmDriven",     label: "KM Driven",        fmt: (v: any) => v ? `${(v / 1000).toFixed(0)}K km` : "—" },
  { key: "fuelType",     label: "Fuel Type",        fmt: (v: any) => v ? String(v).charAt(0).toUpperCase() + String(v).slice(1) : "—" },
  { key: "transmission", label: "Transmission",     fmt: (v: any) => v ? String(v).charAt(0).toUpperCase() + String(v).slice(1) : "—" },
  { key: "bodyType",     label: "Body Type",        fmt: (v: any) => v ? String(v).charAt(0).toUpperCase() + String(v).slice(1) : "—" },
  { key: "ownership",    label: "Ownership",        fmt: (v: any) => v === 1 ? "1st Owner" : v === 2 ? "2nd Owner" : v ? `${v}rd Owner` : "—" },
  { key: "city",         label: "City",             fmt: (v: any) => v ?? "—" },
  { key: "emiStartsAt",  label: "EMI from",         fmt: (v: any) => v ? `₹${v.toLocaleString()}/mo` : "—" },
  { key: "inspectionScore", label: "Inspection Score", fmt: (v: any) => v ? `${v}/100` : "—" },
  { key: "certificationTier", label: "Certification",  fmt: (v: any) => v ? ({ assured_plus: "Assured+", assured: "Assured", select: "Select" }[v as string] ?? v) : "Not Certified" },
  { key: "hasWarranty",  label: "Warranty",         fmt: (v: any, car: any) => v ? `${car.warrantyMonths} months` : "No warranty" },
];

function CertBadge({ tier }: { tier?: string | null }) {
  if (!tier) return null;
  const cfg: Record<string, { label: string; classes: string }> = {
    assured_plus: { label: "Assured+", classes: "bg-purple-500/15 text-purple-700 border-purple-500/30" },
    assured:      { label: "Assured",  classes: "bg-blue-500/15 text-blue-700 border-blue-500/30" },
    select:       { label: "Select",   classes: "bg-green-500/15 text-green-700 border-green-500/30" },
  };
  const c = cfg[tier];
  if (!c) return null;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full border ${c.classes}`}>
      <ShieldCheck className="w-3 h-3" />{c.label}
    </span>
  );
}

export default function Compare() {
  const [selected, setSelected] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [showPicker, setShowPicker] = useState(false);

  const { data: carsData } = useListCars({ page: 1, limit: 50 });
  const allCars: any[] = (carsData as any)?.cars ?? [];
  const selectedCars = selected.map(id => allCars.find((c: any) => c.id === id)).filter(Boolean);

  const filtered = allCars.filter((c: any) =>
    !selected.includes(c.id) &&
    (c.title?.toLowerCase().includes(search.toLowerCase()) || c.brand?.toLowerCase().includes(search.toLowerCase()))
  );

  const addCar = (id: number) => {
    if (selected.length < MAX_COMPARE) setSelected(prev => [...prev, id]);
    setShowPicker(false);
    setSearch("");
  };
  const removeCar = (id: number) => setSelected(prev => prev.filter(x => x !== id));

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-950 to-blue-950 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-3 bg-blue-500/20 text-blue-300 border-blue-500/30">Side-by-Side</Badge>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Compare Cars</h1>
          <p className="text-slate-300 max-w-lg mx-auto">Pick up to 3 cars and compare specs, pricing, inspection scores and more.</p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-10">
        {/* Car selector slots */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          {Array.from({ length: MAX_COMPARE }).map((_, i) => {
            const car = selectedCars[i];
            return (
              <div key={i} className="relative">
                {car ? (
                  <div className="bg-card border-2 border-primary/30 rounded-2xl overflow-hidden">
                    <div className="relative h-44 bg-muted">
                      {car.images?.[0]
                        ? <img src={car.images[0]} alt={car.title} className="w-full h-full object-cover" />
                        : <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200" />}
                      <button
                        onClick={() => removeCar(car.id)}
                        className="absolute top-2 right-2 w-7 h-7 bg-black/60 text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <div className="absolute bottom-2 left-2"><CertBadge tier={car.certificationTier} /></div>
                    </div>
                    <div className="p-4">
                      <p className="font-semibold text-sm leading-tight mb-1">{car.title}</p>
                      <p className="text-primary font-bold text-lg">₹{(car.price / 100000).toFixed(1)}L</p>
                      <Link href={`/cars/${car.id}`}><Button variant="outline" size="sm" className="mt-3 w-full text-xs">View Details <ArrowRight className="w-3 h-3 ml-1" /></Button></Link>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowPicker(true)}
                    className="w-full h-full min-h-[220px] border-2 border-dashed border-muted-foreground/30 rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-primary hover:bg-primary/5 transition-colors group"
                  >
                    <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                      <Plus className="w-6 h-6 text-muted-foreground group-hover:text-primary" />
                    </div>
                    <span className="text-sm text-muted-foreground group-hover:text-primary font-medium">Add Car {i + 1}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Car picker modal */}
        {showPicker && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40" onClick={() => setShowPicker(false)} />
            <div className="relative bg-background rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col">
              <div className="flex items-center justify-between px-5 py-4 border-b">
                <h2 className="font-semibold">Select a Car to Compare</h2>
                <button onClick={() => setShowPicker(false)}><X className="w-5 h-5" /></button>
              </div>
              <div className="px-5 py-3 border-b">
                <input
                  autoFocus
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search brand or model..."
                  className="w-full px-4 py-2 text-sm border rounded-lg bg-muted/30 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="overflow-y-auto flex-1 p-3 space-y-1">
                {filtered.slice(0, 20).map((car: any) => (
                  <button
                    key={car.id}
                    onClick={() => addCar(car.id)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted transition-colors text-left"
                  >
                    <div className="w-14 h-10 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                      {car.images?.[0] ? <img src={car.images[0]} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-muted" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{car.title}</p>
                      <p className="text-xs text-muted-foreground">₹{(car.price / 100000).toFixed(1)}L · {car.city}</p>
                    </div>
                    <CertBadge tier={car.certificationTier} />
                  </button>
                ))}
                {filtered.length === 0 && <p className="text-center text-sm text-muted-foreground py-8">No cars found</p>}
              </div>
            </div>
          </div>
        )}

        {/* Comparison table */}
        {selectedCars.length >= 2 && (
          <div className="overflow-x-auto rounded-2xl border">
            <table className="w-full">
              <thead>
                <tr className="bg-muted/50">
                  <th className="text-left px-5 py-3 text-sm font-semibold text-muted-foreground w-40">Specification</th>
                  {selectedCars.map((car: any) => (
                    <th key={car.id} className="px-5 py-3 text-center text-sm font-semibold">{car.brand} {car.model}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SPEC_ROWS.map((row, ri) => {
                  const values = selectedCars.map((car: any) => row.fmt(car[row.key], car));
                  const allSame = values.every(v => v === values[0]);
                  return (
                    <tr key={row.key} className={ri % 2 === 0 ? "bg-background" : "bg-muted/20"}>
                      <td className="px-5 py-3 text-sm font-medium text-muted-foreground">{row.label}</td>
                      {values.map((val, vi) => (
                        <td key={vi} className={`px-5 py-3 text-center text-sm font-medium ${!allSame && row.key === "price" && val === values.reduce((a, b) => (parseFloat(a) < parseFloat(b) ? a : b)) ? "text-green-600" : ""}`}>
                          {row.key === "certificationTier" && selectedCars[vi]?.certificationTier
                            ? <CertBadge tier={selectedCars[vi].certificationTier} />
                            : row.key === "hasWarranty"
                              ? <span className={selectedCars[vi]?.hasWarranty ? "text-green-600" : "text-muted-foreground"}>{val}</span>
                              : val}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {selectedCars.length < 2 && (
          <div className="text-center py-20 text-muted-foreground">
            <Shield className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium mb-1">Add at least 2 cars to compare</p>
            <p className="text-sm">Click "+ Add Car" above to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}
