import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { useGetFeaturedCars, useGetBrands, useGetMarketplaceStats, useGetTrendingCars, useListTestimonials } from "@workspace/api-client-react";
import { Search, Shield, Award, Zap, ChevronRight, Star, CheckCircle2, TrendingUp, Clock, HeartHandshake, Fuel, Gauge, MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

function useCountUp(target: number, duration = 2000, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return count;
}

function CarCard({ car }: { car: any }) {
  const [, setLocation] = useLocation();
  return (
    <div
      className="group bg-card border rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer"
      onClick={() => setLocation(`/cars/${car.id}`)}
      data-testid={`card-car-${car.id}`}
    >
      <div className="relative h-48 overflow-hidden bg-muted">
        {car.images?.[0] ? (
          <img src={car.images[0]} alt={car.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800" />
        )}
        {car.isCertified && (
          <div className="absolute top-3 left-3 bg-primary text-primary-foreground text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1">
            <Shield className="w-3 h-3" /> AutoPrime Certified
          </div>
        )}
        <div className="absolute top-3 right-3 bg-black/60 text-white text-xs font-semibold px-2 py-1 rounded-full">
          {car.inspectionScore?.toFixed(0) ?? "—"}/100
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-sm truncate mb-1">{car.title}</h3>
        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
          <span className="flex items-center gap-1"><Gauge className="w-3 h-3" />{car.kmDriven?.toLocaleString()} km</span>
          <span className="flex items-center gap-1"><Fuel className="w-3 h-3" />{car.fuelType}</span>
          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{car.city}</span>
        </div>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-lg font-bold text-foreground">₹{(car.price / 100000).toFixed(1)}L</p>
            <p className="text-xs text-muted-foreground">EMI from ₹{car.emiStartsAt?.toLocaleString()}/mo</p>
          </div>
          <Badge variant="secondary" className="text-xs capitalize">{car.transmission}</Badge>
        </div>
      </div>
    </div>
  );
}

const BODY_TYPES = [
  { label: "SUV", icon: "🚙", count: "1,234" },
  { label: "Sedan", icon: "🚗", count: "987" },
  { label: "Hatchback", icon: "🚘", count: "654" },
  { label: "Pickup", icon: "🛻", count: "234" },
  { label: "Van", icon: "🚐", count: "123" },
  { label: "Convertible", icon: "🏎️", count: "89" },
];

const BUDGET_RANGES = [
  { label: "Under 3L", min: 0, max: 300000 },
  { label: "3L – 5L", min: 300000, max: 500000 },
  { label: "5L – 10L", min: 500000, max: 1000000 },
  { label: "10L – 20L", min: 1000000, max: 2000000 },
  { label: "20L – 40L", min: 2000000, max: 4000000 },
  { label: "40L+", min: 4000000, max: 99999999 },
];

const WHY_CHOOSE = [
  { icon: Shield, title: "200-Point Inspection", desc: "Every car goes through a rigorous inspection by certified experts before listing." },
  { icon: Award, title: "AutoPrime Certified", desc: "Cars that pass our inspection earn the AutoPrime certification badge — your trust guarantee." },
  { icon: Zap, title: "AI Valuation", desc: "Get an instant, accurate market valuation powered by our proprietary AI engine." },
  { icon: HeartHandshake, title: "Doorstep Service", desc: "Test drive at home, pickup for inspection, and delivery — all at your doorstep." },
  { icon: TrendingUp, title: "Best Price Guarantee", desc: "We analyze real-time market data to ensure you always get the best price." },
  { icon: Clock, title: "7-Day Return Policy", desc: "Not happy? Return within 7 days — no questions asked." },
];

const FAQS = [
  { q: "How does AutoPrime inspect a car?", a: "Every car goes through a 200-point inspection covering engine, exterior, interior, electrical systems, tyres, and documentation. A certified inspector assigns a score from 0-100." },
  { q: "Can I get financing through AutoPrime?", a: "Yes! AutoPrime has partnered with leading banks including HDFC, ICICI, SBI, and Axis Bank to offer competitive auto loan rates. Apply directly on our platform." },
  { q: "What is the AutoPrime Certified badge?", a: "Cars that score above 80 on our inspection and pass all documentation checks earn the AutoPrime Certified badge, indicating top condition and full transparency." },
  { q: "How long does the selling process take?", a: "Typically 3–7 business days from valuation to payment. We inspect your car, make an offer, and arrange pickup and payment once you accept." },
  { q: "Is there a warranty on used cars?", a: "AutoPrime Certified cars come with a 1-year / 15,000 km warranty. Additional extended warranty options are available during checkout." },
];

export default function Home() {
  const [statsVisible, setStatsVisible] = useState(false);
  const [searchBrand, setSearchBrand] = useState("");
  const [, setLocation] = useLocation();
  const statsRef = useRef<HTMLDivElement>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const { data: featuredCars, isLoading: loadingFeatured } = useGetFeaturedCars();
  const { data: brands, isLoading: loadingBrands } = useGetBrands();
  const { data: stats } = useGetMarketplaceStats();
  const { data: trendingCars } = useGetTrendingCars();
  const { data: testimonials } = useListTestimonials();

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setStatsVisible(true);
    }, { threshold: 0.3 });
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  const totalCars = useCountUp(stats?.totalCars ?? 12000, 1800, statsVisible);
  const totalBrands = useCountUp(stats?.totalBrands ?? 30, 1500, statsVisible);
  const totalCities = useCountUp(stats?.totalCities ?? 40, 1200, statsVisible);
  const totalCustomers = useCountUp(stats?.totalCustomers ?? 18500, 2000, statsVisible);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchBrand) params.set("brand", searchBrand);
    setLocation(`/cars?${params.toString()}`);
  };

  return (
    <div className="min-h-screen">
      {/* HERO */}
      <section className="relative min-h-[88vh] flex items-center overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1600&q=80')", backgroundSize: "cover", backgroundPosition: "center" }} />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-900/60 to-transparent" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl">
            <Badge className="mb-6 bg-blue-500/20 text-blue-300 border-blue-500/30 text-sm px-3 py-1">
              AI-Powered Used Car Platform
            </Badge>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6">
              Find Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">Prime</span> Car
            </h1>
            <p className="text-lg text-slate-300 mb-10 max-w-xl">
              India's most trusted marketplace for certified used cars. Every car is AI-evaluated, 200-point inspected, and backed by a 7-day return guarantee.
            </p>

            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
              <Select onValueChange={setSearchBrand}>
                <SelectTrigger className="bg-white/10 border-white/20 text-white flex-1 h-11" data-testid="select-brand">
                  <SelectValue placeholder="Select brand..." />
                </SelectTrigger>
                <SelectContent>
                  {["Maruti Suzuki", "Hyundai", "Tata", "Honda", "Toyota", "BMW", "Mercedes-Benz", "Audi", "Kia", "Volkswagen", "Jeep", "Mahindra"].map(b => (
                    <SelectItem key={b} value={b}>{b}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="Search model, city..."
                className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 flex-1 h-11"
                data-testid="input-search"
              />
              <Button onClick={handleSearch} size="lg" className="h-11 px-8 bg-primary hover:bg-primary/90" data-testid="button-search">
                <Search className="w-4 h-4 mr-2" /> Search
              </Button>
            </div>

            <div className="flex flex-wrap gap-5 mt-8">
              {[["18,500+", "Happy Customers"], ["200-pt", "Inspection"], ["7-Day", "Return Policy"], ["Instant", "AI Valuation"]].map(([val, label]) => (
                <div key={label} className="text-center">
                  <div className="text-2xl font-bold text-white">{val}</div>
                  <div className="text-xs text-slate-400">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
          {[0, 1, 2].map(i => <div key={i} className={`w-2 h-2 rounded-full ${i === 0 ? "bg-white" : "bg-white/30"}`} />)}
        </div>
      </section>

      {/* STATS */}
      <section ref={statsRef} className="py-12 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              [totalCars.toLocaleString() + "+", "Cars Available"],
              [totalBrands + "+", "Brands"],
              [totalCities + "+", "Cities Served"],
              [totalCustomers.toLocaleString() + "+", "Happy Customers"],
            ].map(([value, label]) => (
              <div key={label}>
                <div className="text-3xl md:text-4xl font-bold">{value}</div>
                <div className="text-primary-foreground/70 text-sm mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED CARS */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold mb-2">Featured Cars</h2>
              <p className="text-muted-foreground">Hand-picked, certified, and ready for you</p>
            </div>
            <Link href="/cars">
              <Button variant="outline" className="hidden md:flex items-center gap-2">
                View All <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {loadingFeatured
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="rounded-2xl border overflow-hidden">
                    <Skeleton className="h-48 w-full" />
                    <div className="p-4 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-6 w-1/2 mt-2" />
                    </div>
                  </div>
                ))
              : featuredCars?.map(car => <CarCard key={car.id} car={car} />)
            }
          </div>
          <div className="text-center mt-8 md:hidden">
            <Link href="/cars"><Button variant="outline">View All Cars</Button></Link>
          </div>
        </div>
      </section>

      {/* BROWSE BY BRAND */}
      <section className="py-20 bg-muted/40">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">Browse by Brand</h2>
            <p className="text-muted-foreground">Find certified cars from your favourite brand</p>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
            {loadingBrands
              ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
              : brands?.slice(0, 8).map(({ brand, count }) => (
                  <Link
                    key={brand}
                    href={`/cars?brand=${encodeURIComponent(brand)}`}
                    className="flex flex-col items-center gap-2 p-4 bg-card border rounded-xl hover:border-primary hover:shadow-md transition-all group cursor-pointer"
                    data-testid={`link-brand-${brand}`}
                  >
                    <span className="text-2xl">{brand === "BMW" ? "🔵" : brand === "Mercedes-Benz" ? "⭐" : brand === "Audi" ? "🔴" : brand === "Tata" ? "🟠" : brand === "Hyundai" ? "🟢" : "🚗"}</span>
                    <span className="text-xs font-medium text-center leading-tight">{brand}</span>
                    <span className="text-xs text-muted-foreground">{count} cars</span>
                  </Link>
                ))
            }
          </div>
        </div>
      </section>

      {/* BROWSE BY BUDGET */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">Browse by Budget</h2>
            <p className="text-muted-foreground">We have great options for every budget</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {BUDGET_RANGES.map(range => (
              <Link
                key={range.label}
                href={`/cars?minPrice=${range.min}&maxPrice=${range.max}`}
                className="p-4 bg-card border rounded-xl hover:border-primary hover:shadow-md transition-all text-center group"
                data-testid={`link-budget-${range.label}`}
              >
                <div className="text-lg font-bold text-primary group-hover:scale-110 transition-transform">{range.label}</div>
                <div className="text-xs text-muted-foreground mt-1">View cars</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BROWSE BY BODY TYPE */}
      <section className="py-20 bg-muted/40">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">Browse by Body Type</h2>
            <p className="text-muted-foreground">SUV, sedan, hatchback — whatever suits your style</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {BODY_TYPES.map(type => (
              <Link
                key={type.label}
                href={`/cars?bodyType=${type.label.toLowerCase()}`}
                className="flex flex-col items-center gap-3 p-5 bg-card border rounded-2xl hover:border-primary hover:shadow-lg transition-all group text-center"
                data-testid={`link-bodytype-${type.label}`}
              >
                <span className="text-4xl">{type.icon}</span>
                <div>
                  <div className="font-semibold text-sm">{type.label}</div>
                  <div className="text-xs text-muted-foreground">{type.count}+ cars</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold mb-3">Why AutoPrime?</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Buying or selling a used car shouldn't feel like a gamble. We've built a platform that puts trust first, always.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {WHY_CHOOSE.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex gap-4 p-6 bg-card border rounded-2xl hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{title}</h3>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 200-POINT INSPECTION */}
      <section className="py-20 bg-slate-950 text-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <Badge className="mb-4 bg-blue-500/20 text-blue-300 border-blue-500/30">200-Point Inspection</Badge>
              <h2 className="text-4xl font-bold mb-6">Every Car, Thoroughly Inspected</h2>
              <p className="text-slate-300 mb-8">Our certified inspection team checks every inch of every car — from engine internals to paint depth. You get the full report before you buy.</p>
              <div className="grid grid-cols-2 gap-4 mb-8">
                {["Engine & Drivetrain", "Electrical Systems", "Exterior & Body", "Interior & Comfort", "Tyres & Brakes", "Documentation"].map(item => (
                  <div key={item} className="flex items-center gap-2 text-sm text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-blue-400 flex-shrink-0" /> {item}
                  </div>
                ))}
              </div>
              <Link href="/cars?isCertified=true">
                <Button className="bg-blue-500 hover:bg-blue-600">View Certified Cars <ArrowRight className="w-4 h-4 ml-2" /></Button>
              </Link>
            </div>
            <div className="relative">
              <img src="https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=700&q=80" alt="Car inspection" className="rounded-2xl w-full object-cover aspect-[4/3]" />
              <div className="absolute bottom-6 left-6 right-6 bg-black/70 backdrop-blur-sm rounded-xl p-4">
                <div className="flex items-center justify-between text-white">
                  <div>
                    <div className="text-2xl font-bold">92/100</div>
                    <div className="text-xs text-slate-300">Inspection Score</div>
                  </div>
                  <div className="text-right">
                    <Badge className="bg-green-500/20 text-green-300 border-green-500/30">Excellent</Badge>
                    <div className="text-xs text-slate-300 mt-1">AutoPrime Certified</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SELL YOUR CAR */}
      <section className="py-20 bg-gradient-to-br from-primary/5 to-blue-50 dark:from-primary/5 dark:to-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <img src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=700&q=80" alt="Sell your car" className="rounded-2xl w-full object-cover aspect-[4/3]" />
            </div>
            <div>
              <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">Sell in 7 Days</Badge>
              <h2 className="text-4xl font-bold mb-4">Get the Best Price for Your Car</h2>
              <p className="text-muted-foreground mb-8">Our AI engine analyses real-time market data to give you an instant, accurate valuation. Free pickup, instant payment.</p>
              <div className="space-y-4 mb-8">
                {[["1. Instant AI Valuation", "Get your car's market value in seconds"], ["2. Free Home Inspection", "Our expert inspects at your doorstep"], ["3. Best Offer Guaranteed", "Accept the offer — we handle the rest"]].map(([step, desc]) => (
                  <div key={step} className="flex gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-sm">{step}</div>
                      <div className="text-xs text-muted-foreground">{desc}</div>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/sell"><Button size="lg" data-testid="button-sell-hero">Sell Your Car Now <ArrowRight className="w-4 h-4 ml-2" /></Button></Link>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-2">What Our Customers Say</h2>
            <p className="text-muted-foreground">Trusted by thousands of happy buyers and sellers</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(testimonials ?? []).slice(0, 6).map(t => (
              <div key={t.id} className="bg-card border rounded-2xl p-6 hover:shadow-md transition-shadow" data-testid={`card-testimonial-${t.id}`}>
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < Math.floor(t.rating) ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-3">"{t.review}"</p>
                <div className="flex items-center gap-3">
                  {t.avatarUrl && <img src={t.avatarUrl} alt={t.customerName} className="w-10 h-10 rounded-full object-cover" />}
                  <div>
                    <div className="font-semibold text-sm">{t.customerName}</div>
                    <div className="text-xs text-muted-foreground">{t.city} · {t.carPurchased}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-muted/40">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-2">Frequently Asked Questions</h2>
            <p className="text-muted-foreground">Everything you need to know about AutoPrime</p>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <div key={i} className="bg-card border rounded-xl overflow-hidden" data-testid={`faq-item-${i}`}>
                <button
                  className="w-full text-left px-6 py-4 font-medium flex items-center justify-between hover:bg-muted/50 transition-colors"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  {faq.q}
                  <ChevronRight className={`w-4 h-4 flex-shrink-0 transition-transform ${openFaq === i ? "rotate-90" : ""}`} />
                </button>
                {openFaq === i && (
                  <div className="px-6 py-4 border-t text-sm text-muted-foreground">{faq.a}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Find Your Prime Car?</h2>
          <p className="text-primary-foreground/80 mb-8 max-w-md mx-auto">Join 18,500+ customers who found their perfect car on AutoPrime</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/cars"><Button size="lg" variant="secondary" data-testid="button-browse-cars">Browse Cars</Button></Link>
            <Link href="/sell"><Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10">Sell Your Car</Button></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
