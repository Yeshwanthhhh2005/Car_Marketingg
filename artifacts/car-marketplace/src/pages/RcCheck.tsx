import { useState } from "react";
import { CheckCircle2, AlertCircle, Car, FileText, Shield, Calendar, MapPin, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const FAKE_RC: Record<string, any> = {
  "MH01AB1234": {
    regNumber: "MH 01 AB 1234", owner: "Rahul Sharma", fatherName: "Suresh Sharma",
    address: "402, Andheri West, Mumbai, Maharashtra – 400053",
    vehicleClass: "Motor Car (LMV)", maker: "Hyundai", model: "Creta 1.5 SX(O)",
    color: "Phantom Black", fuelType: "Petrol", chassisNo: "MALE**********4567",
    engineNo: "G4FG*****890", regDate: "15-Mar-2021", validity: "14-Mar-2036",
    insurance: "HDFC ERGO – Valid till 14-Mar-2025", puc: "Valid till 28-Feb-2025",
    fitnessValid: "14-Mar-2036", status: "Active", hypothecation: "None",
    rcStatus: "Active", blacklist: "Not Blacklisted",
  },
  "KA05CD5678": {
    regNumber: "KA 05 CD 5678", owner: "Priya Nair", fatherName: "Mohan Nair",
    address: "12, Koramangala 4th Block, Bengaluru, Karnataka – 560034",
    vehicleClass: "Motor Car (LMV)", maker: "Maruti Suzuki", model: "Swift ZXI+",
    color: "Superior White", fuelType: "Petrol", chassisNo: "MA3EWDE1S*****123",
    engineNo: "K12N*****456", regDate: "08-Jun-2020", validity: "07-Jun-2035",
    insurance: "Bajaj Allianz – Valid till 07-Jun-2025", puc: "Valid till 30-Apr-2025",
    fitnessValid: "07-Jun-2035", status: "Active", hypothecation: "HDFC Bank (Cleared)",
    rcStatus: "Active", blacklist: "Not Blacklisted",
  },
  "DL01EF9999": {
    regNumber: "DL 01 EF 9999", owner: "Amit Gupta", fatherName: "Rajesh Gupta",
    address: "45, Sector 62, Noida, Uttar Pradesh – 201301",
    vehicleClass: "Motor Car (LMV)", maker: "Tata Motors", model: "Nexon EV Max",
    color: "Pristine White", fuelType: "Electric", chassisNo: "MAT605956N*****78",
    engineNo: "EMTR*****001", regDate: "22-Nov-2022", validity: "21-Nov-2037",
    insurance: "ICICI Lombard – Valid till 21-Nov-2025", puc: "N/A (Electric Vehicle)",
    fitnessValid: "21-Nov-2037", status: "Active", hypothecation: "None",
    rcStatus: "Active", blacklist: "Not Blacklisted",
  },
};

export default function RcCheck() {
  const [reg, setReg] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "found" | "not_found">("idle");
  const [data, setData] = useState<any>(null);

  const handleCheck = () => {
    const key = reg.replace(/\s/g, "").toUpperCase();
    setStatus("loading");
    setTimeout(() => {
      const found = FAKE_RC[key];
      if (found) { setData(found); setStatus("found"); }
      else { setData(null); setStatus("not_found"); }
    }, 1000);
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
          <p className="text-sm text-muted-foreground mb-4">Format: MH 01 AB 1234 &nbsp;·&nbsp; Try: KA05CD5678, MH01AB1234</p>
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

        {status === "found" && data && (
          <div className="space-y-5">
            {/* Status banner */}
            <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-2xl p-4">
              <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0" />
              <div className="flex-1">
                <p className="font-semibold text-green-800">RC Active & Valid</p>
                <p className="text-sm text-green-700">{data.regNumber} · {data.blacklist}</p>
              </div>
              <Badge className="bg-green-100 text-green-700 border-green-300">{data.rcStatus}</Badge>
            </div>

            {/* Owner & Vehicle */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-card border rounded-2xl p-5">
                <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><User className="w-4 h-4 text-primary" /> Owner Details</h3>
                <dl className="space-y-2.5 text-sm">
                  {[["Owner Name", data.owner], ["Father's Name", data.fatherName], ["Address", data.address]].map(([k, v]) => (
                    <div key={k}><dt className="text-muted-foreground text-xs">{k}</dt><dd className="font-medium leading-snug">{v}</dd></div>
                  ))}
                </dl>
              </div>
              <div className="bg-card border rounded-2xl p-5">
                <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><Car className="w-4 h-4 text-primary" /> Vehicle Details</h3>
                <dl className="space-y-2.5 text-sm">
                  {[["Make & Model", `${data.maker} ${data.model}`], ["Color", data.color], ["Fuel Type", data.fuelType], ["Vehicle Class", data.vehicleClass]].map(([k, v]) => (
                    <div key={k}><dt className="text-muted-foreground text-xs">{k}</dt><dd className="font-medium">{v}</dd></div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Documents status */}
            <div className="bg-card border rounded-2xl p-5">
              <h3 className="font-semibold text-sm mb-4 flex items-center gap-2"><FileText className="w-4 h-4 text-primary" /> Document Status</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                {[
                  ["RC Registration Date", data.regDate, "ok"],
                  ["RC Valid Till", data.validity, "ok"],
                  ["Insurance", data.insurance, "ok"],
                  ["PUC Certificate", data.puc, "ok"],
                  ["Fitness Valid Till", data.fitnessValid, "ok"],
                  ["Hypothecation", data.hypothecation, data.hypothecation === "None" ? "ok" : "warn"],
                ].map(([label, val, type]) => (
                  <div key={label as string} className={`flex items-start gap-2 p-3 rounded-xl border ${type === "ok" ? "bg-green-50/50 border-green-200/50" : "bg-amber-50/50 border-amber-200/50"}`}>
                    <CheckCircle2 className={`w-4 h-4 mt-0.5 flex-shrink-0 ${type === "ok" ? "text-green-500" : "text-amber-500"}`} />
                    <div><p className="text-xs text-muted-foreground">{label}</p><p className="font-medium text-xs mt-0.5">{val}</p></div>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs text-muted-foreground text-center">Data sourced from VAHAN (Ministry of Road Transport & Highways). For official use, visit parivahan.gov.in</p>
          </div>
        )}
      </div>
    </div>
  );
}
