import { useState } from "react";
import { useListCars } from "@workspace/api-client-react";
import { Link, useSearch, useLocation } from "wouter";
import {
  Shield, Fuel, Gauge, MapPin, SlidersHorizontal, Grid3X3, List,
  ChevronLeft, ChevronRight, X, Award, Users, ShieldCheck, Heart, RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const BRANDS = ["Maruti Suzuki","Hyundai","Tata","Honda","Toyota","BMW","Mercedes-Benz","Audi","Kia","Volkswagen","Jeep","Mahindra"];
const FUEL_TYPES = ["petrol","diesel","electric","hybrid","cng"];
const TRANSMISSIONS = ["manual","automatic"];
const BODY_TYPES = ["sedan","suv","hatchback","coupe","pickup","van","convertible"];
const CERT_TIERS = [
  { value: "assured_plus", label: "Assured+", classes: "bg-purple-500/15 text-purple-600 border-purple-500/30" },
  { value: "assured",      label: "Assured",  classes: "bg-blue-500/15 text-blue-600 border-blue-500/30" },
  { value: "select",       label: "Select",   classes: "bg-green-500/15 text-green-600 border-green-500/30" },
];
const SORT_OPTIONS = [
  { value: "newest",     label: "Newest First" },
  { value: "price_asc",  label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "year_desc",  label: "Year: Newest" },
  { value: "km_asc",     label: "Lowest KM" },
];

function CertBadge({ tier }: { tier: string | null | undefined }) {
  if (!tier) return null;
  const cfg: Record<string, { label: string; classes: string }> = {
    assured_plus: { label: "Assured+", classes: "bg-purple-500/15 text-purple-700 border-purple-500/30" },
    assured:      { label: "Assured",  classes: "bg-blue-500/15 text-blue-700 border-blue-500/30" },
    select:       { label: "Select",   classes: "bg-green-500/15 text-green-700 border-green-500/30" },
  };
  const c = cfg[tier];
  if (!c) return null;
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full border ${c.classes}`}>
      <ShieldCheck className="w-2.5 h-2.5" />{c.label}
    </span>
  );
}

function CarCard({ car, view, wishlisted, onWishlist }: { car: any; view: "grid" | "list"; wishlisted: boolean; onWishlist: (id: number) => void }) {
  const ownerLabel = car.ownership === 1 ? "1st Owner" : car.ownership === 2 ? "2nd Owner" : `${car.ownership}rd Owner`;

  const heartBtn = (
    <button
      onClick={e => { e.preventDefault(); e.stopPropagation(); onWishlist(car.id); }}
      className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors shadow ${wishlisted ? "bg-red-500 text-white" : "bg-white/90 text-slate-500 hover:bg-white hover:text-red-500"}`}
      aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
    >
      <Heart className={`w-4 h-4 ${wishlisted ? "fill-current" : ""}`} />
    </button>
  );

  if (view === "list") {
    return (
      <Link href={`/cars/${car.id}`} className="flex gap-4 bg-card border rounded-2xl overflow-hidden hover:shadow-lg transition-all group" data-testid={`card-car-${car.id}`}>
        <div className="w-44 flex-shrink-0 overflow-hidden bg-muted relative">
          {car.images?.[0]
            ? <img src={car.images[0]} alt={car.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            : <div className="w-full h-full bg-muted" />}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {car.certificationTier && <CertBadge tier={car.certificationTier} />}
          </div>
          <div className="absolute top-2 right-2">{heartBtn}</div>
        </div>
        <div className="p-4 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="font-semibold">{car.title}</h3>
              <div className="flex gap-1 flex-shrink-0">
                {car.hasWarranty && <Badge className="text-xs bg-amber-500/10 text-amber-700 border-amber-500/20"><Award className="w-3 h-3 mr-1" />Warranty</Badge>}
              </div>
            </div>
            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mb-3">
              <span className="flex items-center gap-1"><Gauge className="w-3 h-3" />{car.kmDriven?.toLocaleString()} km</span>
              <span className="flex items-center gap-1 capitalize"><Fuel className="w-3 h-3" />{car.fuelType}</span>
              <span className="capitalize">{car.transmission}</span>
              <span className="flex items-center gap-1"><Users className="w-3 h-3" />{ownerLabel}</span>
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{car.city}</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xl font-bold">₹{(car.price / 100000).toFixed(1)}L</p>
              <p className="text-xs text-muted-foreground">EMI from ₹{car.emiStartsAt?.toLocaleString()}/mo</p>
            </div>
            <Badge variant="outline" className="text-xs">{car.inspectionScore?.toFixed(0) ?? "—"}/100</Badge>
          </div>
          <div className="mt-2 pt-2 border-t flex items-center gap-1.5 text-[11px] text-emerald-700">
            <RotateCcw className="w-3 h-3" />
            <span className="font-medium">5-day money-back guarantee</span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/cars/${car.id}`} className="group bg-card border rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1" data-testid={`card-car-${car.id}`}>
      <div className="relative h-48 overflow-hidden bg-muted">
        {car.images?.[0]
          ? <img src={car.images[0]} alt={car.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          : <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300" />}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {car.certificationTier && <CertBadge tier={car.certificationTier} />}
          {car.hasWarranty && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 border border-amber-500/30">
              <Award className="w-2.5 h-2.5" />Warranty
            </span>
          )}
        </div>
        <div className="absolute top-3 right-3 flex flex-col items-end gap-2">
          <div className="bg-black/60 text-white text-xs font-semibold px-2 py-1 rounded-full">
            {car.inspectionScore?.toFixed(0) ?? "—"}/100
          </div>
          {heartBtn}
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
            <p className="text-lg font-bold">₹{(car.price / 100000).toFixed(1)}L</p>
            <p className="text-xs text-muted-foreground">EMI ₹{car.emiStartsAt?.toLocaleString()}/mo</p>
          </div>
          <Badge variant="secondary" className="text-xs capitalize">{car.transmission}</Badge>
        </div>
        <div className="mt-3 pt-3 border-t flex items-center gap-1.5 text-[11px] text-emerald-700">
          <RotateCcw className="w-3 h-3" />
          <span className="font-medium">5-day money-back guarantee</span>
        </div>
      </div>
    </Link>
  );
}

export default function Cars() {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);
  const [wishlist, setWishlist] = useState<Set<number>>(new Set());
  const toggleWishlist = (id: number) => setWishlist(prev => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next; });
  const [filters, setFilters] = useState<Record<string, any>>({
    brand: [],
    fuelType: [],
    transmission: [],
    bodyType: [],
    certificationTier: [],
    ownership: [],
    minPrice: 0,
    maxPrice: 10000000,
  });

  const params: any = { page, limit: 12, sortBy };
  if (filters.brand.length === 1) params.brand = filters.brand[0];
  if (filters.fuelType.length === 1) params.fuelType = filters.fuelType[0];
  if (filters.transmission.length === 1) params.transmission = filters.transmission[0];
  if (filters.bodyType.length === 1) params.bodyType = filters.bodyType[0];
  if (filters.minPrice > 0) params.minPrice = filters.minPrice;
  if (filters.maxPrice < 10000000) params.maxPrice = filters.maxPrice;
  if (filters.certificationTier.length > 0) params.isCertified = "true";

  const { data, isLoading } = useListCars(params);

  const toggleFilter = (key: string, value: string) => {
    setFilters(prev => {
      const arr = prev[key] as string[];
      return { ...prev, [key]: arr.includes(value) ? arr.filter(v => v !== value) : [...arr, value] };
    });
    setPage(1);
  };

  const activeFiltersCount =
    filters.brand.length + filters.fuelType.length + filters.transmission.length +
    filters.bodyType.length + filters.certificationTier.length + filters.ownership.length;

  const resetFilters = () => {
    setFilters({ brand: [], fuelType: [], transmission: [], bodyType: [], certificationTier: [], ownership: [], minPrice: 0, maxPrice: 10000000 });
    setPage(1);
  };

  // Client-side filter for cert tier and ownership (mock doesn't support these params)
  const filteredCars = (data?.cars ?? []).filter(car => {
    if (filters.certificationTier.length > 0 && !filters.certificationTier.includes((car as any).certificationTier)) return false;
    if (filters.ownership.length > 0 && !filters.ownership.includes(String((car as any).ownership))) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-muted/30 py-4">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Used Cars</h1>
            <p className="text-sm text-muted-foreground">{data?.total ?? "..."} cars available</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="md:hidden" onClick={() => setShowFilters(!showFilters)} data-testid="button-show-filters">
              <SlidersHorizontal className="w-4 h-4 mr-1" /> Filters {activeFiltersCount > 0 && <Badge className="ml-1 h-4 px-1 text-xs">{activeFiltersCount}</Badge>}
            </Button>
            <Select value={sortBy} onValueChange={v => { setSortBy(v); setPage(1); }}>
              <SelectTrigger className="w-40 h-9" data-testid="select-sort">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="hidden md:flex gap-1 border rounded-lg p-1">
              <button onClick={() => setView("grid")} className={`p-1.5 rounded ${view === "grid" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`} data-testid="button-view-grid"><Grid3X3 className="w-4 h-4" /></button>
              <button onClick={() => setView("list")} className={`p-1.5 rounded ${view === "list" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`} data-testid="button-view-list"><List className="w-4 h-4" /></button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className={`w-64 flex-shrink-0 ${showFilters ? "block" : "hidden"} md:block`}>
            <div className="bg-card border rounded-2xl p-5 sticky top-20 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Filters</h2>
                {activeFiltersCount > 0 && (
                  <button onClick={resetFilters} className="text-xs text-destructive hover:underline flex items-center gap-1">
                    <X className="w-3 h-3" /> Clear all
                  </button>
                )}
              </div>

              <div>
                <h3 className="text-sm font-medium mb-3">Price Range</h3>
                <div className="px-1">
                  <Slider
                    min={0} max={10000000} step={100000}
                    value={[filters.minPrice, filters.maxPrice]}
                    onValueChange={([min, max]) => { setFilters(prev => ({ ...prev, minPrice: min, maxPrice: max })); setPage(1); }}
                    className="mb-2"
                    data-testid="slider-price"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>₹{(filters.minPrice / 100000).toFixed(0)}L</span>
                    <span>₹{(filters.maxPrice / 100000).toFixed(0)}L</span>
                  </div>
                </div>
              </div>

              {/* Certification Tier */}
              <div>
                <h3 className="text-sm font-medium mb-3">Certification</h3>
                <div className="space-y-2">
                  {CERT_TIERS.map(tier => (
                    <div key={tier.value} className="flex items-center gap-2">
                      <Checkbox
                        id={`cert-${tier.value}`}
                        checked={filters.certificationTier.includes(tier.value)}
                        onCheckedChange={() => toggleFilter("certificationTier", tier.value)}
                        data-testid={`checkbox-cert-${tier.value}`}
                      />
                      <Label htmlFor={`cert-${tier.value}`} className="cursor-pointer">
                        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full border ${tier.classes}`}>
                          <ShieldCheck className="w-3 h-3" />{tier.label}
                        </span>
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ownership */}
              <div>
                <h3 className="text-sm font-medium mb-3">Ownership</h3>
                <div className="space-y-2">
                  {[["1","1st Owner"],["2","2nd Owner"],["3","3rd Owner or more"]].map(([val, label]) => (
                    <div key={val} className="flex items-center gap-2">
                      <Checkbox
                        id={`own-${val}`}
                        checked={filters.ownership.includes(val)}
                        onCheckedChange={() => toggleFilter("ownership", val)}
                        data-testid={`checkbox-own-${val}`}
                      />
                      <Label htmlFor={`own-${val}`} className="text-sm cursor-pointer">{label}</Label>
                    </div>
                  ))}
                </div>
              </div>

              {[
                { key: "brand", label: "Brand", items: BRANDS },
                { key: "fuelType", label: "Fuel Type", items: FUEL_TYPES },
                { key: "transmission", label: "Transmission", items: TRANSMISSIONS },
                { key: "bodyType", label: "Body Type", items: BODY_TYPES },
              ].map(({ key, label, items }) => (
                <div key={key}>
                  <h3 className="text-sm font-medium mb-3 capitalize">{label}</h3>
                  <div className="space-y-2">
                    {items.map(item => (
                      <div key={item} className="flex items-center gap-2">
                        <Checkbox
                          id={`${key}-${item}`}
                          checked={filters[key].includes(item)}
                          onCheckedChange={() => toggleFilter(key, item)}
                          data-testid={`checkbox-${key}-${item}`}
                        />
                        <Label htmlFor={`${key}-${item}`} className="text-sm capitalize cursor-pointer">{item}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {/* Results */}
          <div className="flex-1 min-w-0">
            {isLoading ? (
              <div className={`grid gap-6 ${view === "grid" ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"}`}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="rounded-2xl border overflow-hidden">
                    <Skeleton className="h-48 w-full" />
                    <div className="p-4 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-6 w-1/2 mt-2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredCars.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-muted flex items-center justify-center">
                  <SlidersHorizontal className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">No cars found</h3>
                <p className="text-muted-foreground mb-4">Try adjusting your filters</p>
                <Button variant="outline" onClick={resetFilters}>Clear Filters</Button>
              </div>
            ) : (
              <>
                <div className={`grid gap-6 ${view === "grid" ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"}`}>
                  {filteredCars.map(car => <CarCard key={car.id} car={car} view={view} wishlisted={wishlist.has(car.id)} onWishlist={toggleWishlist} />)}
                </div>
                {(data?.totalPages ?? 1) > 1 && (
                  <div className="flex items-center justify-center gap-3 mt-10">
                    <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} data-testid="button-prev-page">
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <span className="text-sm text-muted-foreground">Page {page} of {data?.totalPages}</span>
                    <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page === data?.totalPages} data-testid="button-next-page">
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
