import { useState } from "react";
import { useParams } from "wouter";
import { useGetCar, getGetCarQueryKey, useGetSimilarCars, getGetSimilarCarsQueryKey, useBookTestDrive, useCalculateEmi, useListFinancingOffers } from "@workspace/api-client-react";
import {
  Shield, Fuel, Gauge, MapPin, ChevronLeft, ChevronRight, CheckCircle2, Star,
  Calendar, Clock, ArrowRight, Zap, RotateCcw, TrendingDown, BadgeCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

function EmiCalculator({ carPrice }: { carPrice: number }) {
  const [downPayment, setDownPayment] = useState(Math.round(carPrice * 0.2));
  const [tenure, setTenure] = useState(60);
  const [interestRate, setInterestRate] = useState(8.5);
  const calculateEmi = useCalculateEmi();
  const loanAmount = carPrice - downPayment;
  const monthlyRate = interestRate / 12 / 100;
  const emi = Math.round(loanAmount * monthlyRate * Math.pow(1 + monthlyRate, tenure) / (Math.pow(1 + monthlyRate, tenure) - 1));

  return (
    <div className="bg-card border rounded-2xl p-5">
      <h3 className="font-semibold mb-5 flex items-center gap-2"><Zap className="w-4 h-4 text-primary" /> EMI Calculator</h3>
      <div className="space-y-5">
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Down Payment</span>
            <span className="font-medium">₹{(downPayment / 100000).toFixed(1)}L</span>
          </div>
          <Slider min={0} max={carPrice * 0.6} step={10000} value={[downPayment]} onValueChange={([v]) => setDownPayment(v)} data-testid="slider-down-payment" />
        </div>
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Loan Tenure</span>
            <span className="font-medium">{tenure} months</span>
          </div>
          <Slider min={12} max={84} step={12} value={[tenure]} onValueChange={([v]) => setTenure(v)} data-testid="slider-tenure" />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            {[12, 24, 36, 48, 60, 72, 84].map(t => <span key={t}>{t}</span>)}
          </div>
        </div>
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Interest Rate</span>
            <span className="font-medium">{interestRate}% p.a.</span>
          </div>
          <Slider min={7} max={15} step={0.1} value={[interestRate]} onValueChange={([v]) => setInterestRate(v)} data-testid="slider-interest" />
        </div>
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary">₹{emi.toLocaleString()}<span className="text-base font-normal text-muted-foreground">/mo</span></div>
            <div className="text-xs text-muted-foreground mt-1">Loan amount: ₹{(loanAmount / 100000).toFixed(1)}L · {tenure} months</div>
          </div>
        </div>
        <Link href="/financing">
          <Button variant="outline" className="w-full" size="sm">View Financing Offers</Button>
        </Link>
      </div>
    </div>
  );
}

// Assured Resale Value — guaranteed buyback at the end of a fixed ownership
// window. Heuristic depreciation curve:
//   • 6 months  → ~85% of purchase price
//   • 12 months → ~78%
//   • 18 months → ~70%
// Linear interpolation between months; 10,000 km/yr included in the quote.
function BuybackCalculator({ carPrice, year }: { carPrice: number; year: number }) {
  const [months, setMonths] = useState(12);
  const carAgeYears = new Date().getFullYear() - year;
  // Cars older than 5 years aren't eligible.
  const eligible = carAgeYears <= 5;

  // Base retention curve from 85% (m=6) down to 70% (m=18).
  const retention = 0.85 - ((months - 6) / 12) * 0.15;
  // Older cars get a small additional discount.
  const ageAdjusted = Math.max(0.55, retention - carAgeYears * 0.01);
  const buybackPrice = Math.round(carPrice * ageAdjusted);
  const youKeep = carPrice - buybackPrice;

  return (
    <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/40 dark:from-emerald-950/40 dark:to-emerald-900/20 border border-emerald-200/60 dark:border-emerald-900/40 rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-1">
        <BadgeCheck className="w-4 h-4 text-emerald-600" />
        <h3 className="font-semibold text-emerald-900 dark:text-emerald-100">Assured Buyback</h3>
      </div>
      <p className="text-xs text-emerald-700/80 dark:text-emerald-300/80 mb-5">
        Lock a guaranteed resale price now. Sell this car back to AutoPrime at the agreed value — no inspection surprises.
      </p>

      {!eligible ? (
        <div className="text-sm text-emerald-900/80 dark:text-emerald-100/80 bg-white/60 dark:bg-emerald-950/40 rounded-xl p-4 border border-emerald-200/50">
          <TrendingDown className="w-4 h-4 inline mr-1.5 -mt-0.5" />
          Buyback program is available only on cars up to 5 years old. This vehicle is {carAgeYears} years old.
        </div>
      ) : (
        <div className="space-y-5">
          <div>
            <div className="flex justify-between text-sm mb-2 text-emerald-900 dark:text-emerald-100">
              <span>Ownership period</span>
              <span className="font-semibold">{months} months</span>
            </div>
            <Slider min={6} max={18} step={3} value={[months]} onValueChange={([v]) => setMonths(v)} data-testid="slider-buyback-months" />
            <div className="flex justify-between text-[11px] text-emerald-700/70 dark:text-emerald-300/70 mt-1">
              {[6, 9, 12, 15, 18].map((m) => <span key={m}>{m}m</span>)}
            </div>
          </div>

          <div className="bg-white/70 dark:bg-emerald-950/40 border border-emerald-200/40 rounded-xl p-4">
            <div className="flex items-baseline justify-between mb-1">
              <span className="text-xs text-emerald-700/80 dark:text-emerald-300/80">Guaranteed buyback price</span>
              <span className="text-xs text-emerald-700/80 dark:text-emerald-300/80">{Math.round(ageAdjusted * 100)}% retained</span>
            </div>
            <div className="text-2xl font-bold text-emerald-900 dark:text-emerald-100">
              ₹{(buybackPrice / 100000).toFixed(2)}L
            </div>
            <div className="text-xs text-emerald-700/80 dark:text-emerald-300/80 mt-1">
              You only pay ₹{(youKeep / 100000).toFixed(2)}L net for {months} months of ownership.
            </div>
          </div>

          <div className="text-[11px] text-emerald-700/70 dark:text-emerald-300/70 leading-relaxed">
            Includes up to {((months / 12) * 10000).toLocaleString()} km usage. Optional add-on at checkout — final price confirmed after a 5-min inspection at buyback.
          </div>
        </div>
      )}
    </div>
  );
}

export default function CarDetail() {
  const { id } = useParams();
  const { toast } = useToast();
  const [imgIdx, setImgIdx] = useState(0);
  const [activeTab, setActiveTab] = useState("overview");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("10:00");

  const { data: car, isLoading } = useGetCar(Number(id), {
    query: { enabled: !!id, queryKey: getGetCarQueryKey(Number(id)) }
  });
  const { data: similar } = useGetSimilarCars(Number(id), {
    query: { enabled: !!id, queryKey: getGetSimilarCarsQueryKey(Number(id)) }
  });
  const { data: offers } = useListFinancingOffers();
  const bookTestDrive = useBookTestDrive();

  if (isLoading) return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <Skeleton className="aspect-[16/9] w-full rounded-2xl" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-20 w-full" />
        </div>
        <div><Skeleton className="h-80 w-full rounded-2xl" /></div>
      </div>
    </div>
  );

  if (!car) return (
    <div className="container mx-auto px-4 py-20 text-center">
      <h2 className="text-2xl font-bold mb-2">Car not found</h2>
      <Link href="/cars"><Button>Browse Cars</Button></Link>
    </div>
  );

  const images = car.images ?? [];
  const report = car.inspectionReport as any;

  const handleBookTestDrive = () => {
    if (!bookingDate) {
      toast({ title: "Please select a date", variant: "destructive" });
      return;
    }
    bookTestDrive.mutate(
      { data: { carId: car.id, scheduledDate: bookingDate, scheduledTime: bookingTime, address: car.city } },
      {
        onSuccess: () => toast({ title: "Test drive booked!", description: "We'll confirm your appointment shortly." }),
        onError: () => toast({ title: "Booking failed", variant: "destructive" }),
      }
    );
  };

  const tabs = ["overview", "inspection", "features", "ownership", "financing"];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <div className="relative bg-muted rounded-2xl overflow-hidden aspect-[16/9]">
              {images[imgIdx] ? (
                <img src={images[imgIdx]} alt={car.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800" />
              )}
              {images.length > 1 && (
                <>
                  <button onClick={() => setImgIdx(i => (i - 1 + images.length) % images.length)} className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors" data-testid="button-prev-image"><ChevronLeft className="w-5 h-5" /></button>
                  <button onClick={() => setImgIdx(i => (i + 1) % images.length)} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors" data-testid="button-next-image"><ChevronRight className="w-5 h-5" /></button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {images.map((_, i) => <div key={i} className={`w-2 h-2 rounded-full ${i === imgIdx ? "bg-white" : "bg-white/40"}`} />)}
                  </div>
                </>
              )}
              {car.isCertified && (
                <div className="absolute top-4 left-4 bg-primary text-primary-foreground text-sm font-semibold px-3 py-1.5 rounded-full flex items-center gap-2">
                  <Shield className="w-4 h-4" /> AutoPrime Certified
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setImgIdx(i)} className={`flex-shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-colors ${i === imgIdx ? "border-primary" : "border-transparent"}`} data-testid={`button-image-thumb-${i}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Title & Key Info */}
            <div>
              <div className="flex items-start justify-between gap-4 mb-3">
                <h1 className="text-2xl md:text-3xl font-bold">{car.title}</h1>
                {report && (
                  <Badge variant="outline" className="flex-shrink-0 text-sm px-3 py-1">
                    <Star className="w-3 h-3 mr-1 fill-yellow-400 text-yellow-400" />
                    {report.overallScore}/100
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Gauge className="w-4 h-4" />{car.kmDriven?.toLocaleString()} km</span>
                <span className="flex items-center gap-1 capitalize"><Fuel className="w-4 h-4" />{car.fuelType}</span>
                <span className="capitalize">{car.transmission}</span>
                <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{car.city}</span>
                <span>{car.ownership === 1 ? "1st Owner" : car.ownership === 2 ? "2nd Owner" : `${car.ownership}rd Owner`}</span>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b flex gap-0 overflow-x-auto">
              {tabs.map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2.5 text-sm font-medium capitalize whitespace-nowrap border-b-2 transition-colors ${activeTab === tab ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                  data-testid={`tab-${tab}`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {activeTab === "overview" && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  ["Year", car.year],
                  ["Fuel Type", car.fuelType],
                  ["Transmission", car.transmission],
                  ["Body Type", car.bodyType],
                  ["Engine", car.engineCC ? `${car.engineCC} cc` : "—"],
                  ["Max Power", car.maxPower ?? "—"],
                  ["Max Torque", car.maxTorque ?? "—"],
                  ["Mileage", car.mileage ?? "—"],
                  ["Seating", car.seatingCapacity ? `${car.seatingCapacity} Seats` : "—"],
                  ["Color", car.color ?? "—"],
                  ["Reg. Year", car.registrationYear ?? "—"],
                  ["Insurance", car.insuranceValid ? "Valid" : "Expired"],
                ].map(([k, v]) => (
                  <div key={k as string} className="bg-muted/50 rounded-xl p-3">
                    <div className="text-xs text-muted-foreground mb-1">{k}</div>
                    <div className="font-medium text-sm capitalize">{v}</div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "inspection" && (
              <div>
                {report ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 p-4 bg-card border rounded-xl">
                      <div className="text-center">
                        <div className="text-4xl font-bold text-primary">{report.overallScore}</div>
                        <div className="text-xs text-muted-foreground">/ {report.totalPoints} pts</div>
                      </div>
                      <div className="flex-1">
                        <div className="h-3 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full" style={{ width: `${(report.overallScore / report.totalPoints) * 100}%` }} />
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground mt-1">
                          <span>Inspected by {report.inspectorName}</span>
                          <span>{report.inspectedAt}</span>
                        </div>
                      </div>
                    </div>
                    {report.sections?.map((section: any) => (
                      <div key={section.name} className="bg-card border rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium">{section.name}</h4>
                          <Badge variant="secondary">{section.score}/{section.maxScore}</Badge>
                        </div>
                        <div className="space-y-2">
                          {section.items?.map((item: any) => (
                            <div key={item.name} className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">{item.name}</span>
                              <Badge variant={item.status === "good" ? "default" : item.status === "fair" ? "secondary" : "destructive"} className="text-xs capitalize">{item.status}</Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 text-muted-foreground">
                    <Shield className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p>Inspection report not available</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "features" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(car.features ?? []).length > 0 ? (car.features as string[]).map(f => (
                  <div key={f} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" /> {f}
                  </div>
                )) : <p className="text-muted-foreground">No features listed</p>}
              </div>
            )}

            {activeTab === "ownership" && (
              <div className="space-y-3">
                {(car.ownershipHistory as any[] ?? []).map((record: any) => (
                  <div key={record.ownerNumber} className="flex items-center gap-4 p-4 bg-card border rounded-xl">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold">{record.ownerNumber}</div>
                    <div>
                      <div className="font-medium text-sm">Owner {record.ownerNumber}</div>
                      <div className="text-xs text-muted-foreground">{record.fromYear}{record.toYear ? ` – ${record.toYear}` : " – Present"} · {record.city}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "financing" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {offers?.map(offer => (
                  <div key={offer.id} className="bg-card border rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">{offer.bankName}</h4>
                      <Badge className="text-primary bg-primary/10 border-primary/20">{offer.interestRate}% p.a.</Badge>
                    </div>
                    <div className="text-xs text-muted-foreground mb-3">Up to {offer.maxTenure} months · ₹{(offer.maxLoanAmount / 100000).toFixed(0)}L max loan</div>
                    <div className="space-y-1">
                      {offer.features?.slice(0, 2).map((f: string) => (
                        <div key={f} className="flex items-center gap-1.5 text-xs"><CheckCircle2 className="w-3 h-3 text-primary" />{f}</div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Similar Cars */}
            {similar && similar.length > 0 && (
              <div className="pt-4">
                <h2 className="text-xl font-bold mb-4">Similar Cars</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {similar.slice(0, 4).map(c => (
                    <Link key={c.id} href={`/cars/${c.id}`} className="flex gap-3 bg-card border rounded-xl overflow-hidden hover:shadow-md transition-shadow group" data-testid={`card-similar-${c.id}`}>
                      <div className="w-28 flex-shrink-0 overflow-hidden">
                        {c.images?.[0] ? <img src={c.images[0]} alt={c.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" /> : <div className="w-full h-full bg-muted" />}
                      </div>
                      <div className="p-3">
                        <h4 className="font-medium text-sm line-clamp-2">{c.title}</h4>
                        <p className="text-primary font-bold text-sm mt-1">₹{(c.price / 100000).toFixed(1)}L</p>
                        <p className="text-xs text-muted-foreground">{c.kmDriven?.toLocaleString()} km · {c.city}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right - Sticky Sidebar */}
          <div className="space-y-4">
            <div className="sticky top-20 space-y-4">
              <div className="bg-card border rounded-2xl p-5 shadow-sm">
                <div className="text-3xl font-bold mb-1">₹{(car.price / 100000).toFixed(1)}L</div>
                <div className="text-sm text-muted-foreground mb-5">
                  EMI from ₹{car.emiStartsAt?.toLocaleString()}/mo · {car.year} · {car.kmDriven?.toLocaleString()} km
                </div>
                <Button className="w-full mb-3" size="lg" data-testid="button-buy-now">Buy Now <ArrowRight className="w-4 h-4 ml-2" /></Button>
                <Button variant="outline" className="w-full" size="lg" data-testid="button-reserve">Reserve for ₹999</Button>
              </div>

              {/* Test Drive Booking */}
              <div className="bg-card border rounded-2xl p-5">
                <h3 className="font-semibold mb-4 flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" /> Schedule Test Drive</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Select Date</label>
                    <input
                      type="date"
                      value={bookingDate}
                      onChange={e => setBookingDate(e.target.value)}
                      min={new Date().toISOString().split("T")[0]}
                      className="w-full border rounded-lg px-3 py-2 text-sm bg-background"
                      data-testid="input-booking-date"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Select Time</label>
                    <select
                      value={bookingTime}
                      onChange={e => setBookingTime(e.target.value)}
                      className="w-full border rounded-lg px-3 py-2 text-sm bg-background"
                      data-testid="select-booking-time"
                    >
                      {["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <Button onClick={handleBookTestDrive} className="w-full" variant="outline" disabled={bookTestDrive.isPending} data-testid="button-book-test-drive">
                    <Clock className="w-4 h-4 mr-2" />
                    {bookTestDrive.isPending ? "Booking..." : "Book Test Drive"}
                  </Button>
                </div>
              </div>

              <EmiCalculator carPrice={car.price} />
              <BuybackCalculator carPrice={car.price} year={car.year} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
