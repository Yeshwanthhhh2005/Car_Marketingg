import { useState } from "react";
import { CheckCircle2, AlertCircle, Car, FileText, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { vahanApi, type RcLookup } from "@/lib/api";

export default function RcCheck() {
  const [reg, setReg] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "found" | "not_found" | "error">("idle");
  const [data, setData] = useState<RcLookup | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cached, setCached] = useState(false);

  const handleCheck = async () => {
    const key = reg.replace(/\s/g, "").toUpperCase();
    if (!key) return;
    setStatus("loading");
    setError(null);
    try {
      const res = await vahanApi.rcLookup(key);
      setData(res.data);
      setCached(res.cached);
      setStatus("found");
    } catch (err) {
      const msg = (err as Error).message ?? "";
      if (msg.toLowerCase().includes("not found") || msg.toLowerCase().includes("fixture")) {
        setStatus("not_found");
        setData(null);
      } else if (msg.toLowerCase().includes("unauthorized")) {
        setStatus("error");
        setError("Please log in to check RC status.");
      } else {
        setStatus("error");
        setError(msg || "Lookup failed.");
      }
    }
  };

  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-br from-slate-950 to-blue-950 text-white py-14">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-4 bg-blue-500/20 text-blue-300 border-blue-500/30">VAHAN Data</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">RC Status Check</h1>
          <p className="text-slate-300 max-w-xl mx-auto">Check complete vehicle registration details, insurance validity, PUC status and more — instantly.</p>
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
              {status === "loading" ? "Checking..." : "Check RC"}
            </Button>
          </div>
        </div>

        {status === "not_found" && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-2xl p-5 text-red-700">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">No Record Found</p>
              <p className="text-sm mt-1">No vehicle found with registration number <strong>{reg}</strong>. Please verify the number and try again.</p>
            </div>
          </div>
        )}

        {status === "error" && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-2xl p-5 text-red-700">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Lookup failed</p>
              <p className="text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        {status === "found" && data && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-2xl p-4">
              <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0" />
              <div className="flex-1">
                <p className="font-semibold text-green-800">RC Found</p>
                <p className="text-sm text-green-700">{data.registrationNumber} {cached && "· Cached result"}</p>
              </div>
              <Badge className="bg-green-100 text-green-700 border-green-300">{data.rtoCode ?? "—"}</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-card border rounded-2xl p-5">
                <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><User className="w-4 h-4 text-primary" /> Owner & RTO</h3>
                <dl className="space-y-2.5 text-sm">
                  {[
                    ["Owner Name", data.ownerName ?? "—"],
                    ["RTO", data.rtoName ?? "—"],
                    ["Registered At", data.registeredAt ?? "—"],
                  ].map(([k, v]) => (
                    <div key={k}><dt className="text-muted-foreground text-xs">{k}</dt><dd className="font-medium leading-snug">{v}</dd></div>
                  ))}
                </dl>
              </div>
              <div className="bg-card border rounded-2xl p-5">
                <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><Car className="w-4 h-4 text-primary" /> Vehicle Details</h3>
                <dl className="space-y-2.5 text-sm">
                  {[
                    ["Make & Model", `${data.brand ?? ""} ${data.model ?? ""}`.trim() || "—"],
                    ["Variant", data.variant ?? "—"],
                    ["Year", data.year ? String(data.year) : "—"],
                    ["Fuel Type", data.fuelType ?? "—"],
                    ["Body Type", data.bodyType ?? "—"],
                  ].map(([k, v]) => (
                    <div key={k}><dt className="text-muted-foreground text-xs">{k}</dt><dd className="font-medium">{v}</dd></div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="bg-card border rounded-2xl p-5">
              <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><FileText className="w-4 h-4 text-primary" /> Document Status</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                {[
                  ["Insurance", data.insuranceExpiry ? `Valid till ${data.insuranceExpiry}` : "Unknown", data.insuranceValid ? "ok" : "warn"],
                  ["PUC", data.pucExpiry ? `Valid till ${data.pucExpiry}` : "Unknown", "ok"],
                  ["Engine No.", data.engineNumber ?? "—", "ok"],
                  ["Chassis No.", data.chassisNumber ?? "—", "ok"],
                ].map(([label, val, type]) => (
                  <div key={label as string} className={`flex items-start gap-2 p-3 rounded-xl border ${type === "ok" ? "bg-green-50/50 border-green-200/50" : "bg-amber-50/50 border-amber-200/50"}`}>
                    <CheckCircle2 className={`w-4 h-4 mt-0.5 flex-shrink-0 ${type === "ok" ? "text-green-500" : "text-amber-500"}`} />
                    <div><p className="text-xs text-muted-foreground">{label}</p><p className="font-medium text-xs mt-0.5">{val}</p></div>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs text-muted-foreground text-center">Data sourced from VAHAN (Ministry of Road Transport & Highways) via Surepass. For official use, visit parivahan.gov.in</p>
          </div>
        )}
      </div>
    </div>
  );
}
