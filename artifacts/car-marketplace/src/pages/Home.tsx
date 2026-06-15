import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { useGetFeaturedCars, useGetBrands, useGetMarketplaceStats, useListTestimonials } from "@workspace/api-client-react";
import { useQuery } from "@tanstack/react-query";
import {
  Search, Shield, Award, Zap, ChevronRight, Star, CheckCircle2, TrendingUp, Clock,
  HeartHandshake, Fuel, Gauge, MapPin, ArrowRight, Car, Wrench, FileText,
  IndianRupee, Sparkles, BadgeCheck, Users, ShieldCheck, Truck, Bus, CarFront,
  Leaf, Battery, Cog, Settings, ShoppingBag, HandCoins, RotateCcw, Home as HomeIcon,
  ArrowLeftRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { BrandLogo } from "@/components/BrandLogo";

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

function CertBadge({ tier }: { tier: string | null | undefined }) {
  if (!tier) return null;
  const configs: Record<string, { label: string; classes: string }> = {
    assured_plus: { label: "Assured+", classes: "bg-purple-500/15 text-purple-600 border-purple-500/30" },
    assured:      { label: "Assured",  classes: "bg-blue-500/15 text-blue-600 border-blue-500/30" },
    select:       { label: "Select",   classes: "bg-green-500/15 text-green-600 border-green-500/30" },
  };
  const cfg = configs[tier];
  if (!cfg) return null;
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full border ${cfg.classes}`}>
      <ShieldCheck className="w-2.5 h-2.5" /> {cfg.label}
    </span>
  );
}

function CarCard({ car }: { car: any }) {
  const [, setLocation] = useLocation();
  const ownerLabel = car.ownership === 1 ? "1st Owner" : car.ownership === 2 ? "2nd Owner" : `${car.ownership}rd Owner`;
  return (
    <div
      className="group bg-card border rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer flex-shrink-0 w-72"
      onClick={() => setLocation(`/cars/${car.id}`)}
      data-testid={`card-car-${car.id}`}
    >
      <div className="relative h-44 overflow-hidden bg-muted">
        {car.images?.[0] ? (
          <img src={car.images[0]} alt={car.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800" />
        )}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {car.certificationTier && <CertBadge tier={car.certificationTier} />}
          {car.hasWarranty && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 border border-amber-500/30">
              <Award className="w-2.5 h-2.5" /> Warranty
            </span>
          )}
        </div>
        <div className="absolute top-3 right-3 bg-black/60 text-white text-xs font-semibold px-2 py-1 rounded-full">
          {car.inspectionScore?.toFixed(0) ?? "—"}/100
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-sm truncate mb-1">{car.title}</h3>
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2 flex-wrap">
          <span className="flex items-center gap-1"><Gauge className="w-3 h-3" />{car.kmDriven?.toLocaleString()} km</span>
          <span className="flex items-center gap-1"><Fuel className="w-3 h-3" />{car.fuelType}</span>
          <span className="flex items-center gap-1"><Users className="w-3 h-3" />{ownerLabel}</span>
        </div>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-lg font-bold text-foreground">₹{(car.price / 100000).toFixed(1)}L</p>
            <p className="text-xs text-muted-foreground">EMI ₹{car.emiStartsAt?.toLocaleString()}/mo</p>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="w-3 h-3" />{car.city}
          </div>
        </div>
        <div className="mt-3 pt-3 border-t flex items-center gap-1.5 text-[11px] text-emerald-700">
          <RotateCcw className="w-3 h-3" />
          <span className="font-medium">5-day money-back guarantee</span>
        </div>
      </div>
    </div>
  );
}

function GridCarCard({ car }: { car: any }) {
  const [, setLocation] = useLocation();
  const ownerLabel = car.ownership === 1 ? "1st Owner" : car.ownership === 2 ? "2nd Owner" : `${car.ownership}rd Owner`;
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
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {car.certificationTier && <CertBadge tier={car.certificationTier} />}
          {car.hasWarranty && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 border border-amber-500/30">
              <Award className="w-2.5 h-2.5" /> Warranty
            </span>
          )}
        </div>
        <div className="absolute top-3 right-3 bg-black/60 text-white text-xs font-semibold px-2 py-1 rounded-full">
          {car.inspectionScore?.toFixed(0) ?? "—"}/100
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-sm truncate mb-1">{car.title}</h3>
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3 flex-wrap">
          <span className="flex items-center gap-1"><Gauge className="w-3 h-3" />{car.kmDriven?.toLocaleString()} km</span>
          <span className="flex items-center gap-1"><Fuel className="w-3 h-3" />{car.fuelType}</span>
          <span className="flex items-center gap-1"><Users className="w-3 h-3" />{ownerLabel}</span>
          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{car.city}</span>
        </div>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-lg font-bold text-foreground">₹{(car.price / 100000).toFixed(1)}L</p>
            <p className="text-xs text-muted-foreground">EMI from ₹{car.emiStartsAt?.toLocaleString()}/mo</p>
          </div>
          <Badge variant="secondary" className="text-xs capitalize">{car.transmission}</Badge>
        </div>
        <div className="mt-3 pt-3 border-t flex items-center gap-1.5 text-[11px] text-emerald-700">
          <RotateCcw className="w-3 h-3" />
          <span className="font-medium">5-day money-back guarantee</span>
        </div>
      </div>
    </div>
  );
}

const BODY_TYPES = [
  { label: "SUV", Icon: Car, count: "1,234" },
  { label: "Sedan", Icon: CarFront, count: "987" },
  { label: "Hatchback", Icon: Car, count: "654" },
  { label: "Pickup", Icon: Truck, count: "234" },
  { label: "Van", Icon: Bus, count: "123" },
  { label: "Convertible", Icon: CarFront, count: "89" },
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
  { icon: Award, title: "Tiered Certification", desc: "Select, Assured, and Assured+ — three levels of quality assurance for your peace of mind." },
  { icon: Zap, title: "AI Valuation", desc: "Get an instant, accurate market valuation powered by our proprietary AI engine." },
  { icon: HeartHandshake, title: "Doorstep Service", desc: "Test drive at home, pickup for inspection, and delivery — all at your doorstep." },
  { icon: TrendingUp, title: "Best Price Guarantee", desc: "We analyse real-time market data to ensure you always get the best price." },
  { icon: Clock, title: "7-Day Return Policy", desc: "Not happy? Return within 7 days — no questions asked." },
];

const UTILITY_TOOLS = [
  { icon: IndianRupee, label: "Get Instant Valuation", desc: "Know what your car is worth",   href: "/valuation",  color: "text-green-600 bg-green-500/10" },
  { icon: Car,         label: "RC / Registration Check", desc: "Verify ownership details",    href: "/rc-check",   color: "text-blue-600 bg-blue-500/10" },
  { icon: FileText,    label: "eChallan Status",       desc: "Check pending challans",         href: "/echallan",   color: "text-orange-600 bg-orange-500/10" },
  { icon: Shield,      label: "Car Insurance",         desc: "Compare & renew instantly",      href: "/services",   color: "text-purple-600 bg-purple-500/10" },
  { icon: Wrench,      label: "Service Cost Estimator", desc: "Plan your maintenance spend",   href: "/services",   color: "text-rose-600 bg-rose-500/10" },
  { icon: Zap,         label: "FASTag Management",     desc: "Recharge & track your tag",      href: "/services",   color: "text-cyan-600 bg-cyan-500/10" },
];

const CERT_TIERS = [
  {
    tier: "select",
    label: "AutoPrime Select",
    score: "70 – 79",
    color: "border-green-500/30 bg-green-500/5",
    badge: "bg-green-500/15 text-green-600 border-green-500/30",
    items: ["130-point inspection", "Verified documents", "No structural damage"],
  },
  {
    tier: "assured",
    label: "AutoPrime Assured",
    score: "80 – 89",
    color: "border-blue-500/30 bg-blue-500/5",
    badge: "bg-blue-500/15 text-blue-600 border-blue-500/30",
    items: ["170-point inspection", "6-month warranty", "Service history verified", "Engine & transmission certified"],
  },
  {
    tier: "assured_plus",
    label: "AutoPrime Assured+",
    score: "90 – 100",
    color: "border-purple-500/30 bg-purple-500/5 ring-1 ring-purple-500/20",
    badge: "bg-purple-500/15 text-purple-600 border-purple-500/30",
    items: ["200-point inspection", "1-year warranty included", "Full service records", "Paint depth verified", "Free roadside assist"],
    topPick: true,
  },
];

const PRESS_LOGOS = [
  "Economic Times", "NDTV", "Inc42", "YourStory", "Business Standard", "Mint", "TechCrunch", "Moneycontrol",
];

const EXPLORE_TABS = [
  { key: "price",        label: "Price Range" },
  { key: "brand",        label: "Make & Model" },
  { key: "year",         label: "Year" },
  { key: "fuel",         label: "Fuel" },
  { key: "km",           label: "KM Driven" },
  { key: "body",         label: "Body Type" },
  { key: "transmission", label: "Transmission" },
] as const;

type ExploreKey = typeof EXPLORE_TABS[number]["key"];

type ExploreOption = {
  label: string;
  href: string;
  Icon?: React.ComponentType<{ className?: string }>;
  logo?: string;
};

const EXPLORE_OPTIONS: Record<ExploreKey, ExploreOption[]> = {
  price: [
    { label: "Under ₹3L",    href: "/cars?maxPrice=300000" },
    { label: "₹3L – ₹5L",   href: "/cars?minPrice=300000&maxPrice=500000" },
    { label: "₹5L – ₹10L",  href: "/cars?minPrice=500000&maxPrice=1000000" },
    { label: "₹10L – ₹20L", href: "/cars?minPrice=1000000&maxPrice=2000000" },
    { label: "₹20L – ₹40L", href: "/cars?minPrice=2000000&maxPrice=4000000" },
    { label: "Above ₹40L",   href: "/cars?minPrice=4000000" },
  ],
  brand: [
    { label: "Maruti Suzuki",  href: "/cars?brand=Maruti+Suzuki",   logo: "Maruti Suzuki" },
    { label: "Hyundai",        href: "/cars?brand=Hyundai",         logo: "Hyundai" },
    { label: "Tata",           href: "/cars?brand=Tata",            logo: "Tata" },
    { label: "Honda",          href: "/cars?brand=Honda",           logo: "Honda" },
    { label: "Toyota",         href: "/cars?brand=Toyota",          logo: "Toyota" },
    { label: "BMW",            href: "/cars?brand=BMW",             logo: "BMW" },
    { label: "Mahindra",       href: "/cars?brand=Mahindra",        logo: "Mahindra" },
    { label: "Kia",            href: "/cars?brand=Kia",             logo: "Kia" },
    { label: "Volkswagen",     href: "/cars?brand=Volkswagen",      logo: "Volkswagen" },
    { label: "Audi",           href: "/cars?brand=Audi",            logo: "Audi" },
    { label: "Mercedes-Benz",  href: "/cars?brand=Mercedes-Benz",   logo: "Mercedes-Benz" },
    { label: "Jeep",           href: "/cars?brand=Jeep",            logo: "Jeep" },
  ],
  year: [
    { label: "2023",           href: "/cars?minYear=2023" },
    { label: "2022",           href: "/cars?minYear=2022&maxYear=2022" },
    { label: "2021",           href: "/cars?minYear=2021&maxYear=2021" },
    { label: "2020",           href: "/cars?minYear=2020&maxYear=2020" },
    { label: "2019",           href: "/cars?minYear=2019&maxYear=2019" },
    { label: "2018 & older",   href: "/cars?maxYear=2018" },
  ],
  fuel: [
    { label: "Petrol",   href: "/cars?fuelType=petrol",   Icon: Fuel },
    { label: "Diesel",   href: "/cars?fuelType=diesel",   Icon: Fuel },
    { label: "Electric", href: "/cars?fuelType=electric", Icon: Battery },
    { label: "CNG",      href: "/cars?fuelType=cng",      Icon: Fuel },
    { label: "Hybrid",   href: "/cars?fuelType=hybrid",   Icon: Leaf },
  ],
  km: [
    { label: "Under 20,000 km",      href: "/cars?maxKm=20000" },
    { label: "20,000 – 40,000 km",   href: "/cars?minKm=20000&maxKm=40000" },
    { label: "40,000 – 60,000 km",   href: "/cars?minKm=40000&maxKm=60000" },
    { label: "60,000 – 80,000 km",   href: "/cars?minKm=60000&maxKm=80000" },
    { label: "Above 80,000 km",      href: "/cars?minKm=80000" },
  ],
  body: [
    { label: "SUV",         href: "/cars?bodyType=suv",         Icon: Car },
    { label: "Sedan",       href: "/cars?bodyType=sedan",       Icon: CarFront },
    { label: "Hatchback",   href: "/cars?bodyType=hatchback",   Icon: Car },
    { label: "Pickup",      href: "/cars?bodyType=pickup",      Icon: Truck },
    { label: "Convertible", href: "/cars?bodyType=convertible", Icon: CarFront },
    { label: "Van / MPV",   href: "/cars?bodyType=van",         Icon: Bus },
  ],
  transmission: [
    { label: "Automatic", href: "/cars?transmission=automatic", Icon: Settings },
    { label: "Manual",    href: "/cars?transmission=manual",    Icon: Cog },
  ],
};

const FAQS = [
  { q: "How does AutoPrime inspect a car?", a: "Every car goes through up to a 200-point inspection covering engine, exterior, interior, electrical systems, tyres, and documentation. A certified inspector assigns a score from 0–100." },
  { q: "What do Select, Assured, and Assured+ mean?", a: "These are our three certification tiers. Select (70–79): inspected & verified. Assured (80–89): enhanced checks with 6-month warranty. Assured+ (90–100): our gold standard with full 1-year warranty and 200-point inspection." },
  { q: "Can I get financing through AutoPrime?", a: "Yes! AutoPrime has partnered with leading banks including HDFC, ICICI, SBI, and Axis Bank to offer competitive auto loan rates. Apply directly on our platform." },
  { q: "How long does the selling process take?", a: "Typically 3–7 business days from valuation to payment. We inspect your car, make an offer, and arrange pickup and payment once you accept." },
  { q: "Is there a warranty on used cars?", a: "AutoPrime Assured cars include a 6-month warranty. Assured+ cars include a full 1-year / 15,000 km warranty. Additional extended warranty options are available during checkout." },
  { q: "Can I do a test drive before buying?", a: "Absolutely! You can schedule a free test drive at your home or visit one of our 18 Car Hubs across India. Book through the car detail page." },
];

export default function Home() {
  const [statsVisible, setStatsVisible] = useState(false);
  const [searchBrand, setSearchBrand] = useState("");
  const [regNumber, setRegNumber] = useState("");
  const [heroTab, setHeroTab] = useState<"buy" | "sell">("buy");
  const [exploreTab, setExploreTab] = useState<ExploreKey>("price");
  const [, setLocation] = useLocation();
  const statsRef = useRef<HTMLDivElement>(null);
  const newCarsRef = useRef<HTMLDivElement>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const { data: featuredCars, isLoading: loadingFeatured } = useGetFeaturedCars();
  const { data: brands, isLoading: loadingBrands } = useGetBrands();
  const { data: stats } = useGetMarketplaceStats();
  const { data: testimonials } = useListTestimonials();
  const { data: newCars, isLoading: loadingNew } = useQuery({
    queryKey: ["cars", "new"],
    queryFn: () => fetch("/api/cars/new").then(r => r.json()),
  });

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

  const handleBuySearch = () => {
    const params = new URLSearchParams();
    if (searchBrand) params.set("brand", searchBrand);
    setLocation(`/cars?${params.toString()}`);
  };

  const handleRegSearch = () => {
    if (regNumber.trim()) setLocation(`/sell?reg=${encodeURIComponent(regNumber.toUpperCase())}`);
  };

  return (
    <div className="min-h-screen">
      {/* ── HERO ── */}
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
            <p className="text-lg text-slate-300 mb-8 max-w-xl">
              India's most trusted marketplace for certified used cars. Every car AI-evaluated, 200-point inspected, and backed by a 7-day return guarantee.
            </p>

            {/* Hero tabs */}
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl overflow-hidden">
              <div className="flex border-b border-white/10">
                {(["buy", "sell"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setHeroTab(tab)}
                    className={`flex-1 py-3 text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 ${
                      heroTab === tab ? "bg-white/15 text-white" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {tab === "buy" ? (
                      <>
                        <Search className="w-4 h-4" /> Buy a Car
                      </>
                    ) : (
                      <>
                        <IndianRupee className="w-4 h-4" /> Sell Your Car
                      </>
                    )}
                  </button>
                ))}
              </div>
              <div className="p-4">
                {heroTab === "buy" ? (
                  <div className="flex flex-col sm:flex-row gap-3">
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
                    <Button onClick={handleBuySearch} size="lg" className="h-11 px-8 bg-primary hover:bg-primary/90" data-testid="button-search">
                      <Search className="w-4 h-4 mr-2" /> Search
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1 relative">
                      <Car className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <Input
                        placeholder="Enter registration number (e.g. MH01AB1234)"
                        className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 h-11 pl-10 uppercase"
                        value={regNumber}
                        onChange={e => setRegNumber(e.target.value.toUpperCase())}
                        onKeyDown={e => e.key === "Enter" && handleRegSearch()}
                        data-testid="input-reg-number"
                      />
                    </div>
                    <Button onClick={handleRegSearch} size="lg" className="h-11 px-8 bg-green-500 hover:bg-green-600 text-white" data-testid="button-get-value">
                      <IndianRupee className="w-4 h-4 mr-1" /> Get Free Value
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-5 mt-7">
              {[["18,500+", "Happy Customers"], ["200-pt", "Inspection"], ["7-Day", "Return Policy"], ["Instant", "AI Valuation"]].map(([val, label]) => (
                <div key={label} className="text-center">
                  <div className="text-2xl font-bold text-white">{val}</div>
                  <div className="text-xs text-slate-400">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── PROMISE BELT ── */}
      <section className="py-10 bg-gradient-to-b from-background to-muted/30 border-b">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-6">
            {[
              { Icon: ShieldCheck, title: "200-Point Inspection", desc: "Every car. No exceptions." },
              { Icon: RotateCcw,   title: "5-Day Money-Back",     desc: "No-questions return." },
              { Icon: BadgeCheck,  title: "1-Year Warranty",      desc: "Engine & transmission." },
              { Icon: FileText,    title: "Free RC Transfer",     desc: "We handle paperwork." },
              { Icon: HomeIcon,    title: "Home Test Drive",      desc: "At your doorstep." },
            ].map(({ Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3 p-4 rounded-2xl bg-card border hover:border-primary/40 hover:shadow-sm transition-all">
                <div className="w-10 h-10 flex-shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-sm leading-tight">{title}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS STRIP ── */}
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

      {/* ── EXPLORE BY ── */}
      <section className="py-10 bg-background border-b">
        <div className="container mx-auto px-4">
          <h2 className="text-xl font-bold mb-5">Explore By</h2>
          {/* Tab strip */}
          <div className="flex gap-2 overflow-x-auto pb-1 mb-6 scrollbar-none" style={{ scrollbarWidth: "none" }}>
            {EXPLORE_TABS.map(tab => (
              <button
                key={tab.key}
                onClick={() => setExploreTab(tab.key)}
                className={`flex-shrink-0 px-5 py-2 rounded-full text-sm font-medium border transition-all ${
                  exploreTab === tab.key
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-card hover:border-primary hover:text-primary text-muted-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {/* Options chips */}
          <div className="flex flex-wrap gap-3">
            {EXPLORE_OPTIONS[exploreTab].map((opt) => (
              <Link
                key={opt.label}
                href={opt.href}
                className="flex items-center gap-2 px-4 py-2.5 bg-card hover:bg-primary/5 hover:text-primary hover:border-primary border rounded-xl text-sm font-medium transition-all group shadow-sm"
              >
                {opt.logo && <BrandLogo brand={opt.logo} size={20} className="flex-shrink-0" />}
                {opt.Icon && <opt.Icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />}
                {opt.label}
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity -ml-0.5" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED CARS ── */}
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
              : featuredCars?.map(car => <GridCarCard key={car.id} car={car} />)
            }
          </div>
          <div className="text-center mt-8 md:hidden">
            <Link href="/cars"><Button variant="outline">View All Cars</Button></Link>
          </div>
        </div>
      </section>

      {/* ── NEWLY ADDED CAROUSEL ── */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-5 h-5 text-primary" />
                <h2 className="text-2xl font-bold">Newly Added</h2>
              </div>
              <p className="text-muted-foreground text-sm">Fresh arrivals in the last 72 hours</p>
            </div>
            <Link href="/cars?sort=newest">
              <Button variant="outline" size="sm" className="hidden md:flex items-center gap-1">
                See All New <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
          <div
            ref={newCarsRef}
            className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-thin scrollbar-thumb-border"
            style={{ scrollbarWidth: "thin" }}
          >
            {loadingNew
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="rounded-2xl border overflow-hidden flex-shrink-0 w-72">
                    <Skeleton className="h-44 w-full" />
                    <div className="p-4 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-6 w-1/2 mt-2" />
                    </div>
                  </div>
                ))
              : (Array.isArray(newCars) ? newCars : []).map((car: any) => (
                  <div key={car.id} className="snap-start">
                    <CarCard car={car} />
                  </div>
                ))
            }
          </div>
        </div>
      </section>

      {/* ── BROWSE BY BRAND ── */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">Browse by Brand</h2>
            <p className="text-muted-foreground">Find certified cars from your favourite brand</p>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
            {loadingBrands
              ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)
              : brands?.slice(0, 8).map(({ brand, count }) => (
                  <Link
                    key={brand}
                    href={`/cars?brand=${encodeURIComponent(brand)}`}
                    className="flex flex-col items-center justify-center gap-3 p-5 bg-card border rounded-2xl hover:border-primary hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group cursor-pointer"
                    data-testid={`link-brand-${brand}`}
                  >
                    <BrandLogo brand={brand} size={48} className="group-hover:scale-105 transition-transform" />
                    <div className="flex flex-col items-center gap-0.5">
                      <span className="text-sm font-semibold text-center leading-tight">{brand}</span>
                      <span className="text-xs text-muted-foreground">{count} {count === 1 ? "car" : "cars"}</span>
                    </div>
                  </Link>
                ))
            }
          </div>
        </div>
      </section>

      {/* ── BROWSE BY BUDGET ── */}
      <section className="py-20 bg-muted/40">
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

      {/* ── BROWSE BY BODY TYPE ── */}
      <section className="py-20 bg-background">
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

      {/* ── QUICK UTILITY TOOLS ── */}
      <section className="py-20 bg-muted/40">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">Everything Car, In One Place</h2>
            <p className="text-muted-foreground">Beyond buying & selling — tools that every car owner needs</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {UTILITY_TOOLS.map(({ icon: Icon, label, desc, href, color }) => (
              <Link
                key={label}
                href={href}
                className="flex flex-col items-center gap-3 p-5 bg-card border rounded-2xl hover:border-primary hover:shadow-lg transition-all group text-center"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color} group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-semibold text-xs leading-tight mb-0.5">{label}</div>
                  <div className="text-xs text-muted-foreground">{desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── CERTIFICATION TIERS ── */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">Our Quality Promise</Badge>
            <h2 className="text-3xl font-bold mb-3">3 Levels of Certification</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Every AutoPrime certified car earns one of three quality tiers — so you always know exactly what you're getting.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {CERT_TIERS.map(({ label, score, color, badge, items, topPick }) => (
              <div key={label} className={`relative border rounded-2xl p-6 ${color}`}>
                {topPick && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-purple-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                    Most Popular
                  </div>
                )}
                <div className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border mb-3 ${badge}`}>
                  <ShieldCheck className="w-3.5 h-3.5" /> {label}
                </div>
                <div className="text-sm text-muted-foreground mb-4">Inspection Score: <span className="font-semibold text-foreground">{score}</span></div>
                <ul className="space-y-2">
                  {items.map(item => (
                    <li key={item} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/cars?isCertified=true">
              <Button variant="outline">Browse Certified Cars <ArrowRight className="w-4 h-4 ml-2" /></Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── WHY CHOOSE US ── */}
      <section className="py-20 bg-muted/40">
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

      {/* ── 200-POINT INSPECTION ── */}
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
              <div className="flex gap-3">
                <Link href="/cars?isCertified=true">
                  <Button className="bg-blue-500 hover:bg-blue-600">View Certified Cars <ArrowRight className="w-4 h-4 ml-2" /></Button>
                </Link>
                <Link href="/how-it-works">
                  <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">How It Works</Button>
                </Link>
              </div>
            </div>
            <div className="relative">
              <img src="https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=700&q=80" alt="Car inspection" className="rounded-2xl w-full object-cover aspect-[4/3]" />
              <div className="absolute bottom-6 left-6 right-6 bg-black/70 backdrop-blur-sm rounded-xl p-4">
                <div className="flex items-center justify-between text-white">
                  <div>
                    <div className="text-2xl font-bold">96/100</div>
                    <div className="text-xs text-slate-300">Inspection Score</div>
                  </div>
                  <div className="text-right">
                    <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">Assured+</Badge>
                    <div className="text-xs text-slate-300 mt-1">AutoPrime Certified</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SELL YOUR CAR ── */}
      <section className="py-20 bg-gradient-to-br from-primary/5 to-blue-50 dark:from-primary/5 dark:to-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <img src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=700&q=80" alt="Sell your car" className="rounded-2xl w-full object-cover aspect-[4/3]" />
            </div>
            <div>
              <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">Sell in 7 Days</Badge>
              <h2 className="text-4xl font-bold mb-4">Get the Best Price for Your Car</h2>
              <p className="text-muted-foreground mb-6">Enter your registration number for an instant AI-powered valuation. Free pickup, instant payment.</p>

              {/* Inline reg number CTA */}
              <div className="flex gap-2 mb-8">
                <div className="relative flex-1">
                  <Car className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Enter number plate (MH01AB1234)"
                    className="pl-10 h-12 uppercase"
                    value={regNumber}
                    onChange={e => setRegNumber(e.target.value.toUpperCase())}
                    onKeyDown={e => e.key === "Enter" && handleRegSearch()}
                  />
                </div>
                <Button size="lg" className="h-12 px-6" onClick={handleRegSearch} data-testid="button-sell-hero">
                  Get Value
                </Button>
              </div>

              <div className="space-y-4 mb-6">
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
              <p className="text-xs text-muted-foreground">
                Don't have the reg number?{" "}
                <Link href="/sell" className="text-primary underline underline-offset-2">Fill details manually →</Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── PRESS LOGOS ── */}
      <section className="py-14 bg-muted/30 border-y">
        <div className="container mx-auto px-4">
          <p className="text-center text-sm text-muted-foreground mb-8 font-medium uppercase tracking-widest">As Seen In</p>
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
            {PRESS_LOGOS.map(name => (
              <div key={name} className="text-sm font-bold text-muted-foreground/60 hover:text-muted-foreground transition-colors cursor-default tracking-wide uppercase">
                {name}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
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

      {/* ── FAQ ── */}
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

      {/* ── CTA ── */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Find Your Prime Car?</h2>
          <p className="text-primary-foreground/80 mb-8 max-w-md mx-auto">Join 18,500+ customers who found their perfect car on AutoPrime</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/cars"><Button size="lg" variant="secondary" data-testid="button-browse-cars">Browse Cars</Button></Link>
            <Link href="/sell"><Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10">Sell Your Car</Button></Link>
            <Link href="/locations"><Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10">Find a Hub</Button></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
