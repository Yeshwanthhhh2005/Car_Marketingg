import { useState } from "react";
import { Link } from "wouter";
import { MapPin, Phone, Clock, Search, ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

const HUBS = [
  { id: 1, city: "Bengaluru", area: "Koramangala", address: "42, 5th Block, Koramangala, Bengaluru – 560034", phone: "080-6969-4200", hours: "9 AM – 7 PM", cars: 142, rating: 4.8, reviews: 320, services: ["Inspection","Test Drive","Buy","Sell","Finance"] },
  { id: 2, city: "Bengaluru", area: "Whitefield", address: "15, ITPL Main Road, Whitefield, Bengaluru – 560066", phone: "080-6969-4201", hours: "9 AM – 7 PM", cars: 98, rating: 4.7, reviews: 198, services: ["Inspection","Test Drive","Buy","Sell"] },
  { id: 3, city: "Mumbai", area: "Andheri West", address: "Plot 8, MIDC, Andheri West, Mumbai – 400053", phone: "022-6969-4300", hours: "9 AM – 7 PM", cars: 187, rating: 4.9, reviews: 412, services: ["Inspection","Test Drive","Buy","Sell","Finance"] },
  { id: 4, city: "Mumbai", area: "Thane", address: "Manpada Road, Thane West, Mumbai – 400607", phone: "022-6969-4301", hours: "9 AM – 7 PM", cars: 75, rating: 4.6, reviews: 145, services: ["Inspection","Test Drive","Buy","Sell"] },
  { id: 5, city: "Delhi NCR", area: "Gurugram", address: "Sector 37D, Gurugram, Haryana – 122001", phone: "011-6969-4400", hours: "9 AM – 7 PM", cars: 210, rating: 4.8, reviews: 503, services: ["Inspection","Test Drive","Buy","Sell","Finance"] },
  { id: 6, city: "Delhi NCR", area: "Noida", address: "Sector 62, Noida, Uttar Pradesh – 201301", phone: "011-6969-4401", hours: "9 AM – 7 PM", cars: 125, rating: 4.7, reviews: 267, services: ["Inspection","Test Drive","Buy","Sell"] },
  { id: 7, city: "Pune", area: "Hinjewadi", address: "Phase 1, Rajiv Gandhi IT Park, Hinjewadi, Pune – 411057", phone: "020-6969-4500", hours: "9 AM – 7 PM", cars: 93, rating: 4.7, reviews: 178, services: ["Inspection","Test Drive","Buy","Sell","Finance"] },
  { id: 8, city: "Hyderabad", area: "Gachibowli", address: "Nanakramguda Rd, Financial District, Hyderabad – 500032", phone: "040-6969-4600", hours: "9 AM – 7 PM", cars: 118, rating: 4.8, reviews: 234, services: ["Inspection","Test Drive","Buy","Sell","Finance"] },
  { id: 9, city: "Chennai", area: "Velachery", address: "100 Feet Road, Velachery, Chennai – 600042", phone: "044-6969-4700", hours: "9 AM – 7 PM", cars: 88, rating: 4.6, reviews: 162, services: ["Inspection","Test Drive","Buy","Sell"] },
  { id: 10, city: "Kolkata", area: "Salt Lake", address: "Sector V, Salt Lake City, Kolkata – 700091", phone: "033-6969-4800", hours: "9 AM – 7 PM", cars: 67, rating: 4.5, reviews: 98, services: ["Inspection","Test Drive","Buy","Sell"] },
  { id: 11, city: "Ahmedabad", area: "SG Highway", address: "Prahlad Nagar, SG Highway, Ahmedabad – 380015", phone: "079-6969-4900", hours: "9 AM – 7 PM", cars: 72, rating: 4.7, reviews: 143, services: ["Inspection","Test Drive","Buy","Sell","Finance"] },
  { id: 12, city: "Jaipur", area: "Vaishali Nagar", address: "B2 Bypass, Vaishali Nagar, Jaipur – 302021", phone: "0141-6969-5000", hours: "9 AM – 7 PM", cars: 54, rating: 4.6, reviews: 87, services: ["Inspection","Test Drive","Buy","Sell"] },
];

const CITIES = [...new Set(HUBS.map(h => h.city))];

export default function Locations() {
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState("All");

  const filtered = HUBS.filter(h => {
    const matchCity = selectedCity === "All" || h.city === selectedCity;
    const matchSearch = !search || h.city.toLowerCase().includes(search.toLowerCase()) || h.area.toLowerCase().includes(search.toLowerCase());
    return matchCity && matchSearch;
  });

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-950 to-blue-950 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-4 bg-blue-500/20 text-blue-300 border-blue-500/30">18 Cities · 24+ Hubs</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">AutoPrime Car Hubs</h1>
          <p className="text-slate-300 max-w-xl mx-auto mb-8">Visit your nearest hub to test drive, buy, sell, or get your car inspected. Expert staff, no pressure.</p>
          <div className="flex max-w-md mx-auto gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search city or area..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 bg-white/10 border-white/20 text-white placeholder:text-slate-400"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-8 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {[["18+","Cities"], ["24+","Car Hubs"], ["1,600+","Cars in Stock"], ["200+","Certified Inspectors"]].map(([v, l]) => (
              <div key={l}><div className="text-2xl font-bold">{v}</div><div className="text-primary-foreground/70 text-sm">{l}</div></div>
            ))}
          </div>
        </div>
      </section>

      {/* City filter */}
      <section className="py-8 bg-background border-b sticky top-16 z-30">
        <div className="container mx-auto px-4">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {["All", ...CITIES].map(city => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${selectedCity === city ? "bg-primary text-primary-foreground border-primary" : "bg-card hover:border-primary hover:text-primary"}`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Hub cards */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          {filtered.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">No hubs found. Try a different search.</div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-6">{filtered.length} hub{filtered.length !== 1 ? "s" : ""} found</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map(hub => (
                  <div key={hub.id} className="bg-card border rounded-2xl overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="h-36 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center">
                      <MapPin className="w-10 h-10 text-primary opacity-40" />
                    </div>
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div>
                          <h3 className="font-bold text-base">{hub.city} – {hub.area}</h3>
                        </div>
                        <div className="flex items-center gap-1 text-sm flex-shrink-0">
                          <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">{hub.rating}</span>
                          <span className="text-muted-foreground">({hub.reviews})</span>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mb-3">{hub.address}</p>
                      <div className="flex flex-wrap gap-1 mb-4">
                        {hub.services.map(s => (
                          <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
                        ))}
                      </div>
                      <div className="space-y-1.5 text-xs text-muted-foreground mb-4">
                        <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-primary" />{hub.phone}</div>
                        <div className="flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-primary" />{hub.hours}, Mon–Sat</div>
                        <div className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-primary" />{hub.cars} cars in stock</div>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/cars?city=${encodeURIComponent(hub.city)}`} className="flex-1">
                          <Button variant="outline" size="sm" className="w-full text-xs">View Cars</Button>
                        </Link>
                        <Button size="sm" className="flex-1 text-xs">
                          Get Directions <ArrowRight className="w-3 h-3 ml-1" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold mb-3">Can't find a hub near you?</h2>
          <p className="text-primary-foreground/80 mb-6">We offer doorstep test drives and home pickup for inspections in all major cities.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/cars"><Button variant="secondary" size="lg">Browse Cars Online</Button></Link>
            <Link href="/sell"><Button variant="outline" size="lg" className="border-white/40 text-white hover:bg-white/10">Book Home Pickup</Button></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
