import { useState } from "react";
import { useValuateCar, useCreateSellListing } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, TrendingUp, TrendingDown, Minus, ArrowRight, ChevronRight } from "lucide-react";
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

const STEPS = [
  { id: 1, label: "Car Details" },
  { id: 2, label: "AI Valuation" },
  { id: 3, label: "Schedule Pickup" },
  { id: 4, label: "Confirm" },
];

export default function Sell() {
  const [step, setStep] = useState(1);
  const [valuation, setValuation] = useState<any>(null);
  const [listing, setListing] = useState<any>(null);
  const [pickupDate, setPickupDate] = useState("");
  const { toast } = useToast();

  const valuateCar = useValuateCar();
  const createListing = useCreateSellListing();

  const form = useForm({
    resolver: zodResolver(carDetailsSchema),
    defaultValues: { brand: "", model: "", year: 2020, kmDriven: 0, fuelType: "", transmission: "", city: "", askingPrice: 0 },
  });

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
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-3">Sell Your Car</h1>
          <p className="text-slate-300">Get the best price in 3 simple steps. Free inspection, instant payment.</p>
        </div>
      </div>

      {/* Stepper */}
      <div className="bg-background border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-center gap-2">
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex items-center gap-2">
                <div className={`flex items-center gap-2 ${step >= s.id ? "text-primary" : "text-muted-foreground"}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 ${step > s.id ? "bg-primary border-primary text-primary-foreground" : step === s.id ? "border-primary text-primary" : "border-muted-foreground/30"}`}>
                    {step > s.id ? <CheckCircle2 className="w-4 h-4" /> : s.id}
                  </div>
                  <span className="hidden sm:block text-sm font-medium">{s.label}</span>
                </div>
                {i < STEPS.length - 1 && <ChevronRight className="w-4 h-4 text-muted-foreground/30" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10 max-w-2xl">
        {/* Step 1: Car Details */}
        {step === 1 && (
          <div className="bg-card border rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-bold mb-2">Tell us about your car</h2>
            <p className="text-muted-foreground mb-6">We'll use this info to give you an accurate AI valuation</p>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleValuate)} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="brand" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Brand</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger data-testid="select-sell-brand"><SelectValue placeholder="Select brand" /></SelectTrigger></FormControl>
                        <SelectContent>
                          {["Maruti Suzuki", "Hyundai", "Tata", "Honda", "Toyota", "BMW", "Mercedes-Benz", "Audi", "Kia", "Volkswagen", "Jeep", "Mahindra"].map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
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
                    <FormItem><FormLabel>Year of Manufacture</FormLabel><FormControl><Input type="number" placeholder="2020" data-testid="input-sell-year" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="kmDriven" render={({ field }) => (
                    <FormItem><FormLabel>KM Driven</FormLabel><FormControl><Input type="number" placeholder="45000" data-testid="input-sell-km" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="fuelType" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fuel Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger data-testid="select-sell-fuel"><SelectValue placeholder="Fuel type" /></SelectTrigger></FormControl>
                        <SelectContent>
                          {["petrol", "diesel", "electric", "hybrid", "cng"].map(f => <SelectItem key={f} value={f} className="capitalize">{f}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="transmission" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transmission</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger data-testid="select-sell-city"><SelectValue placeholder="Your city" /></SelectTrigger></FormControl>
                        <SelectContent>
                          {["Mumbai", "Delhi", "Bangalore", "Pune", "Hyderabad", "Chennai", "Kolkata", "Ahmedabad", "Jaipur"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="askingPrice" render={({ field }) => (
                    <FormItem><FormLabel>Your Asking Price (₹)</FormLabel><FormControl><Input type="number" placeholder="800000" data-testid="input-sell-price" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <Button type="submit" className="w-full" size="lg" disabled={valuateCar.isPending} data-testid="button-get-valuation">
                  {valuateCar.isPending ? "Analysing..." : "Get AI Valuation"} <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </form>
            </Form>
          </div>
        )}

        {/* Step 2: Valuation */}
        {step === 2 && valuation && (
          <div className="space-y-5">
            <div className="bg-card border rounded-2xl p-8 shadow-sm text-center">
              <div className="text-sm text-muted-foreground mb-2">AI Estimated Value</div>
              <div className="text-5xl font-bold text-primary mb-2">₹{(valuation.estimatedValue / 100000).toFixed(1)}L</div>
              <div className="text-sm text-muted-foreground mb-4">Range: ₹{(valuation.estimatedMin / 100000).toFixed(1)}L – ₹{(valuation.estimatedMax / 100000).toFixed(1)}L</div>
              <Badge className={`text-sm px-3 py-1 ${valuation.marketTrend === "rising" ? "bg-green-500/10 text-green-600 border-green-500/20" : valuation.marketTrend === "falling" ? "bg-red-500/10 text-red-600 border-red-500/20" : "bg-muted text-muted-foreground"}`}>
                {valuation.marketTrend === "rising" ? <TrendingUp className="w-3 h-3 mr-1" /> : valuation.marketTrend === "falling" ? <TrendingDown className="w-3 h-3 mr-1" /> : <Minus className="w-3 h-3 mr-1" />}
                Market {valuation.marketTrend}
              </Badge>
              <div className="mt-5 text-left space-y-2">
                <p className="text-sm font-medium mb-2">Factors considered:</p>
                {valuation.factors?.map((f: string) => (
                  <div key={f} className="flex items-center gap-2 text-sm text-muted-foreground"><CheckCircle2 className="w-4 h-4 text-primary" />{f}</div>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">Edit Details</Button>
              <Button onClick={() => setStep(3)} className="flex-1" data-testid="button-proceed-inspection">Schedule Inspection <ArrowRight className="w-4 h-4 ml-2" /></Button>
            </div>
          </div>
        )}

        {/* Step 3: Schedule */}
        {step === 3 && (
          <div className="bg-card border rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-bold mb-2">Schedule Pickup Inspection</h2>
            <p className="text-muted-foreground mb-6">Our certified inspector will come to your location — free of charge</p>
            <div className="space-y-4 mb-6">
              <div>
                <label className="text-sm font-medium mb-1 block">Preferred Pickup Date</label>
                <input
                  type="date"
                  value={pickupDate}
                  onChange={e => setPickupDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full border rounded-xl px-4 py-3 bg-background"
                  data-testid="input-pickup-date"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                {["Morning (9–12)", "Afternoon (12–4)", "Evening (4–7)"].map(slot => (
                  <button key={slot} className="border rounded-xl p-3 text-sm hover:border-primary hover:bg-primary/5 transition-colors text-center" data-testid={`button-slot-${slot}`}>{slot}</button>
                ))}
              </div>
            </div>
            <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-6">
              <p className="text-sm text-blue-700 dark:text-blue-300"><strong>Free Service:</strong> Our inspector will visit your home, perform the 200-point inspection, and present a final offer on the spot.</p>
            </div>
            <Button onClick={handleCreateListing} className="w-full" size="lg" disabled={createListing.isPending} data-testid="button-confirm-listing">
              {createListing.isPending ? "Confirming..." : "Confirm Listing"} <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}

        {/* Step 4: Confirmation */}
        {step === 4 && (
          <div className="bg-card border rounded-2xl p-8 shadow-sm text-center">
            <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Listing Created!</h2>
            <p className="text-muted-foreground mb-6">Your car has been submitted for inspection. We'll contact you within 24 hours to confirm the appointment.</p>
            <div className="bg-muted/50 rounded-xl p-4 mb-6 text-left">
              <div className="text-sm space-y-2">
                <div className="flex justify-between"><span className="text-muted-foreground">Listing ID</span><span className="font-medium">#{listing?.id ?? "—"}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Status</span><Badge className="capitalize">{listing?.status ?? "pending"}</Badge></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Your Asking Price</span><span className="font-medium">₹{((listing?.askingPrice ?? 0) / 100000).toFixed(1)}L</span></div>
              </div>
            </div>
            <Button variant="outline" className="w-full" onClick={() => { setStep(1); setValuation(null); setListing(null); form.reset(); }} data-testid="button-sell-another">Sell Another Car</Button>
          </div>
        )}
      </div>
    </div>
  );
}
