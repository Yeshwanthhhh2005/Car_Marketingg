import { useState } from "react";
import { useValuateCar, useCreateSellListing } from "@workspace/api-client-react";
import { useSearch } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  CheckCircle2, TrendingUp, TrendingDown, Minus, ArrowRight, ChevronRight,
  Car, Search, Shield, Zap, IndianRupee, Clock, FileCheck,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const carDetailsSchema = z.object({
  brand: z.string().min(1, "Brand is required"),
  model: z.string().min(1, "Model is required"),
  year: z.number({ coerce: true }).min(1990).max(new Date().getFullYear()),
  kmDriven: z.number({ coerce: true }).min(0),
  fuelType: z.string().min(1),
  transmission: z.string().min(1),
  city: z.string().min(1),
  askingPrice: z.number({ coerce: true }).min(10000, "Minimum price is ₹10,000"),
});

const REG_STEPS = [
  { id: 0, label: "Reg Number" },
  { id: 1, label: "Car Details" },
  { id: 2, label: "AI Valuation" },
  { id: 3, label: "Schedule" },
  { id: 4, label: "Confirm" },
];
const MANUAL_STEPS = [
  { id: 1, label: "Car Details" },
  { id: 2, label: "AI Valuation" },
  { id: 3, label: "Schedule" },
  { id: 4, label: "Confirm" },
];

function fakeLookup(reg: string) {
  const db: Record<string, any> = {
    "MH01AB1234": { brand: "Maruti Suzuki", model: "Swift", year: 2019, fuelType: "petrol", transmission: "manual" },
    "KA05CD5678": { brand: "Hyundai", model: "Creta", year: 2021, fuelType: "Petrol", transmission: "Automatic" },
    "DL01EF9999": { brand: "Tata", model: "Nexon EV", year: 2022, fuelType: "Electric", transmission: "Automatic" },
  };
  return db[reg.toUpperCase()] ?? null;
}

export default function Sell() {
  const urlReg = new URLSearchParams(useSearch()).get("reg") ?? "";
  const [regNumber, setRegNumber] = useState(urlReg);
  const [regLooking, setRegLooking] = useState(false);
  const [regFound, setRegFound] = useState<any>(null);
  const [regError, setRegError] = useState("");
  const [useRegFlow, setUseRegFlow] = useState(true);
  const [step, setStep] = useState(urlReg ? 0 : 1);
  const [valuation, setValuation] = useState<any>(null);
  const [listing, setListing] = useState<any>(null);
  const [pickupDate, setPickupDate] = useState("");
  const [pickupSlot, setPickupSlot] = useState("");
  const { toast } = useToast();
  const valuateCar = useValuateCar();
  const createListing = useCreateSellListing();

  const form = useForm({
    resolver: zodResolver(carDetailsSchema),
    defaultValues: { brand: "", model: "", year: 2020, kmDriven: 0, fuelType: "", transmission: "", city: "", askingPrice: 0 },
  });

  const STEPS = useRegFlow ? REG_STEPS : MANUAL_STEPS;
  const activeStep = useRegFlow ? step : Math.max(step, 1);

  const handleRegLookup = () => {
    const reg = regNumber.trim().toUpperCase();
    if (!reg) { setRegError("Please enter a registration number"); return; }
    setRegError("");
    setRegLooking(true);
    setTimeout(() => {
      const found = fakeLookup(reg);
      setRegLooking(false);
      if (found) {
        setRegFound({ ...found, regNumber: reg });
        form.reset({ brand: found.brand, model: found.model, year: found.year, fuelType: found.fuelType, transmission: found.transmission, city: "", kmDriven: 0, askingPrice: 0 });
      } else {
        setRegFound({ regNumber: reg });
        toast({ title: "Registration not found", description: "Please fill in your car details manually." });
      }
      setStep(1);
    }, 1200);
  };

  const handleValuate = (data: z.infer<typeof carDetailsSchema>) => {
    valuateCar.mutate(
      { data: { brand: data.brand, model: data.model, year: data.year, kmDriven: data.kmDriven, fuelType: data.fuelType, transmission: data.transmission, city: data.city } },
      {
        onSuccess: (result) => { setValuation(result); setStep(2); },
        onError: () => toast({ title: "Valuation failed", description: "Please try again", variant: "destructive" }),
      }
    );
  };

  const handleCreateListing = () => {
    const data = form.getValues();
    createListing.mutate(
      { data: { brand: data.brand, model: data.model, year: data.year, kmDriven: data.kmDriven, fuelType: data.fuelType, transmission: data.transmission, city: data.city, askingPrice: data.askingPrice, preferredPickupDate: pickupDate } },
      {
        onSuccess: (result) => { setListing(result); setStep(4); },
        onError: () => toast({ title: "Failed to create listing", variant: "destructive" }),
      }
    );
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Hero */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white py-14">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <Badge className="mb-4 bg-green-500/20 text-green-300 border-green-500/30">Sell in 7 Days</Badge>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">Sell Your Car at the Best Price</h1>
              <p className="text-slate-300 mb-6 max-w-md">India's fastest, most trusted car selling platform. Free inspection, guaranteed offer, doorstep pickup.</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  [Zap, "Instant AI valuation"],
                  [Shield, "Free 200-pt inspection"],
                  [IndianRupee, "Best price guaranteed"],
                  [Clock, "Payment in 7 days"],
                  [Car, "Free doorstep pickup"],
                  [CheckCircle2, "18,500+ sellers trust us"],
                ].map(([Icon, text]: any) => (
                  <div key={text} className="flex items-center gap-2 text-sm text-slate-300">
                    <Icon className="w-4 h-4 text-green-400 flex-shrink-0" /> {text}
                  </div>
                ))}
              </div>
            </div>
            {/* Reg entry widget */}
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6">
              <p className="text-xs font-semibold text-green-400 uppercase tracking-wider mb-1">Start Here</p>
              <h3 className="text-xl font-bold mb-1">Enter Your Reg Number</h3>
              <p className="text-slate-400 text-sm mb-4">We'll auto-fill your car details instantly</p>
              <div className="space-y-3">
                <div className="relative">
                  <Car className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={regNumber}
                    onChange={e => { setRegNumber(e.target.value.toUpperCase()); setRegError(""); }}
                    onKeyDown={e => e.key === "Enter" && handleRegLookup()}
                    placeholder="MH 01 AB 1234"
                    className="w-full bg-white/10 border border-white/20 text-white placeholder:text-slate-500 rounded-xl px-4 py-3 pl-10 text-lg font-mono tracking-widest outline-none focus:border-green-400/60 uppercase"
                    data-testid="input-hero-reg"
                  />
                </div>
                {regError && <p className="text-red-400 text-xs">{regError}</p>}
                <Button onClick={handleRegLookup} disabled={regLooking} className="w-full h-12 bg-green-500 hover:bg-green-600 text-white font-semibold" data-testid="button-hero-reg-lookup">
                  {regLooking
                    ? <><Search className="w-4 h-4 mr-2 animate-spin" />Looking up...</>
                    : <><IndianRupee className="w-4 h-4 mr-2" />Get Free Valuation</>}
                </Button>
                <p className="text-center text-xs text-slate-500">
                  No plate number?{" "}
                  <button onClick={() => { setUseRegFlow(false); setStep(1); }} className="text-slate-300 underline hover:text-white">
                    Fill details manually
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stepper */}
      <div className="bg-background border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-center gap-1 overflow-x-auto">
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex items-center gap-1 flex-shrink-0">
                <div className={`flex items-center gap-1.5 ${activeStep >= s.id ? "text-primary" : "text-muted-foreground"}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${activeStep > s.id ? "bg-primary border-primary text-primary-foreground" : activeStep === s.id ? "border-primary text-primary" : "border-muted-foreground/30"}`}>
                    {activeStep > s.id ? <CheckCircle2 className="w-3.5 h-3.5" /> : s.id === 0 ? "🔍" : s.id}
                  </div>
                  <span className="hidden sm:block text-xs font-medium">{s.label}</span>
                </div>
                {i < STEPS.length - 1 && <ChevronRight className="w-3 h-3 text-muted-foreground/30 flex-shrink-0" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10 max-w-2xl">
        {step === 1 && (
          <div className="bg-card border rounded-2xl p-8 shadow-sm">
            {regFound && (
              <div className={`flex items-center gap-2 mb-5 p-3 rounded-xl text-sm ${regFound.brand ? "bg-green-500/10 border border-green-500/20" : "bg-muted border"}`}>
                <FileCheck className={`w-4 h-4 flex-shrink-0 ${regFound.brand ? "text-green-600" : "text-muted-foreground"}`} />
                <span className={regFound.brand ? "text-green-700 dark:text-green-400" : "text-muted-foreground"}>
                  {regFound.brand ? `Found: ${regFound.brand} ${regFound.model} (${regFound.year}) · ${regFound.regNumber}` : `Reg ${regFound.regNumber} — not found, please fill details`}
                </span>
              </div>
            )}
            <h2 className="text-2xl font-bold mb-2">Tell us about your car</h2>
            <p className="text-muted-foreground mb-6">We'll use this info to give you an accurate AI valuation</p>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleValuate)} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="brand" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Brand</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger data-testid="select-sell-brand"><SelectValue placeholder="Select brand" /></SelectTrigger></FormControl>
                        <SelectContent>
                          {["Maruti Suzuki","Hyundai","Tata","Honda","Toyota","BMW","Mercedes-Benz","Audi","Kia","Volkswagen","Jeep","Mahindra"].map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="model" render={({ field }) => (
                    <FormItem><FormLabel>Model</FormLabel><FormControl><Input placeholder="e.g. Swift, Creta" data-testid="input-sell-model" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="year" render={({ field }) => (
                    <FormItem><FormLabel>Year</FormLabel><FormControl><Input type="number" placeholder="2020" data-testid="input-sell-year" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="kmDriven" render={({ field }) => (
                    <FormItem><FormLabel>KM Driven</FormLabel><FormControl><Input type="number" placeholder="45000" data-testid="input-sell-km" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="fuelType" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fuel Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger data-testid="select-sell-fuel"><SelectValue placeholder="Fuel type" /></SelectTrigger></FormControl>
                        <SelectContent>
                          {["petrol","diesel","electric","hybrid","cng"].map(f => <SelectItem key={f} value={f} className="capitalize">{f}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="transmission" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transmission</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger data-testid="select-sell-transmission"><SelectValue placeholder="Transmission" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="manual">Manual</SelectItem>
                          <SelectItem value="automatic">Automatic</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="city" render={({ field }) => (
                    <FormItem>
                      <FormLabel>City</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger data-testid="select-sell-city"><SelectValue placeholder="Your city" /></SelectTrigger></FormControl>
                        <SelectContent>
                          {["Mumbai","Delhi","Bengaluru","Pune","Hyderabad","Chennai","Kolkata","Ahmedabad","Jaipur"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="askingPrice" render={({ field }) => (
                    <FormItem><FormLabel>Asking Price (₹)</FormLabel><FormControl><Input type="number" placeholder="800000" data-testid="input-sell-price" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <Button type="submit" className="w-full" size="lg" disabled={valuateCar.isPending} data-testid="button-get-valuation">
                  {valuateCar.isPending ? "Analysing..." : "Get AI Valuation"} <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </form>
            </Form>
          </div>
        )}

        {step === 2 && valuation && (
          <div className="space-y-5">
            <div className="bg-card border rounded-2xl p-8 shadow-sm text-center">
              <div className="text-sm text-muted-foreground mb-2">AI Estimated Value</div>
              <div className="text-5xl font-bold text-primary mb-2">₹{(valuation.estimatedValue / 100000).toFixed(1)}L</div>
              <div className="text-sm text-muted-foreground mb-4">Range: ₹{(valuation.estimatedMin / 100000).toFixed(1)}L – ₹{(valuation.estimatedMax / 100000).toFixed(1)}L</div>
              <Badge className={`text-sm px-3 py-1 ${valuation.marketTrend === "rising" ? "bg-green-500/10 text-green-600 border-green-500/20" : "bg-muted text-muted-foreground"}`}>
                {valuation.marketTrend === "rising" ? <TrendingUp className="w-3 h-3 mr-1 inline" /> : valuation.marketTrend === "falling" ? <TrendingDown className="w-3 h-3 mr-1 inline" /> : <Minus className="w-3 h-3 mr-1 inline" />}
                Market {valuation.marketTrend}
              </Badge>
              <div className="mt-5 text-left space-y-2">
                <p className="text-sm font-medium mb-2">Factors considered:</p>
                {valuation.factors?.map((f: string) => (
                  <div key={f} className="flex items-center gap-2 text-sm text-muted-foreground"><CheckCircle2 className="w-4 h-4 text-primary" />{f}</div>
                ))}
              </div>
            </div>
            <div className="bg-card border rounded-2xl p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><FileCheck className="w-4 h-4 text-primary" />Documents to Keep Ready</h3>
              <div className="grid grid-cols-2 gap-2">
                {["RC Book (Original)","Insurance Certificate","PUC Certificate","Service Records","Car Keys (both sets)","NOC (if financed)"].map(doc => (
                  <div key={doc} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" />{doc}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">Edit Details</Button>
              <Button onClick={() => setStep(3)} className="flex-1" data-testid="button-proceed-inspection">
                Schedule Inspection <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="bg-card border rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-bold mb-2">Schedule Pickup Inspection</h2>
            <p className="text-muted-foreground mb-6">Our certified inspector will come to your doorstep — free of charge</p>
            <div className="space-y-4 mb-6">
              <div>
                <label className="text-sm font-medium mb-1 block">Preferred Date</label>
                <input type="date" value={pickupDate} onChange={e => setPickupDate(e.target.value)} min={new Date().toISOString().split("T")[0]} className="w-full border rounded-xl px-4 py-3 bg-background" data-testid="input-pickup-date" />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Preferred Time Slot</label>
                <div className="grid grid-cols-3 gap-3">
                  {["Morning (9–12)","Afternoon (12–4)","Evening (4–7)"].map(slot => (
                    <button key={slot} onClick={() => setPickupSlot(slot)} className={`border rounded-xl p-3 text-sm transition-colors text-center ${pickupSlot === slot ? "border-primary bg-primary/5 text-primary font-medium" : "hover:border-primary hover:bg-muted"}`} data-testid={`button-slot-${slot}`}>{slot}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-6">
              <p className="text-sm text-blue-700 dark:text-blue-300"><strong>Free Service:</strong> Our inspector visits your home, performs the 200-point inspection, and presents a final offer on the spot.</p>
            </div>
            <Button onClick={handleCreateListing} className="w-full" size="lg" disabled={createListing.isPending} data-testid="button-confirm-listing">
              {createListing.isPending ? "Confirming..." : "Confirm Listing"} <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}

        {step === 4 && (
          <div className="bg-card border rounded-2xl p-8 shadow-sm text-center">
            <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Listing Created!</h2>
            <p className="text-muted-foreground mb-6">Your car has been submitted. We'll contact you within 24 hours to confirm the appointment.</p>
            <div className="bg-muted/50 rounded-xl p-4 mb-6 text-left space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Listing ID</span><span className="font-medium">#{listing?.id ?? "—"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Status</span><Badge className="capitalize">{listing?.status ?? "pending"}</Badge></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Asking Price</span><span className="font-medium">₹{((listing?.askingPrice ?? 0) / 100000).toFixed(1)}L</span></div>
              {pickupDate && <div className="flex justify-between"><span className="text-muted-foreground">Pickup Date</span><span className="font-medium">{pickupDate}</span></div>}
              {pickupSlot && <div className="flex justify-between"><span className="text-muted-foreground">Time Slot</span><span className="font-medium">{pickupSlot}</span></div>}
            </div>
            <Button variant="outline" className="w-full" onClick={() => { setStep(useRegFlow ? 0 : 1); setValuation(null); setListing(null); setRegFound(null); setRegNumber(""); form.reset(); }} data-testid="button-sell-another">
              Sell Another Car
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
