import { Link } from "wouter";
import {
  Search, ShieldCheck, Truck, CreditCard, Star, CheckCircle2, ArrowRight, Phone,
  Calendar, FileText, Award, Cog, Zap, Car, Armchair, Disc3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const BUY_STEPS = [
  { icon: Search, step: "01", title: "Search & Shortlist", desc: "Browse thousands of certified cars. Filter by brand, budget, city, fuel type, or certification tier. Save favourites to your dashboard." },
  { icon: Calendar, step: "02", title: "Book a Free Test Drive", desc: "Schedule a test drive at your home or visit one of our 18 Car Hubs. Our experts walk you through the full inspection report on the spot." },
  { icon: FileText, step: "03", title: "Review the Inspection Report", desc: "Get the full 200-point inspection report, ownership history, service records, and insurance details — complete transparency before you buy." },
  { icon: CreditCard, step: "04", title: "Pay & Get Delivery", desc: "Pay online or through your bank loan. RC transfer, insurance, and doorstep delivery are all handled by us — stress-free." },
];

const SELL_STEPS = [
  { icon: Phone, step: "01", title: "Enter Your Reg Number", desc: "Enter your car's registration number. We auto-fill the details from the VAHAN database — no forms to fill." },
  { icon: ShieldCheck, step: "02", title: "AI Valuation in Seconds", desc: "Our AI engine analyses real-time market data, similar listings, and demand signals to give you an accurate price estimate instantly." },
  { icon: Search, step: "03", title: "Free Home Inspection", desc: "A certified inspector visits your home at the chosen time slot, performs the 200-point inspection, and presents a final guaranteed offer." },
  { icon: CreditCard, step: "04", title: "Payment in 7 Days", desc: "Accept the offer and we handle RC transfer, documentation, and pickup. Payment is transferred directly to your bank account." },
];

const INSPECT_STEPS = [
  { label: "Engine & Drivetrain", points: 50, Icon: Cog },
  { label: "Electrical Systems", points: 30, Icon: Zap },
  { label: "Exterior & Body", points: 40, Icon: Car },
  { label: "Interior & Comfort", points: 30, Icon: Armchair },
  { label: "Tyres & Brakes", points: 30, Icon: Disc3 },
  { label: "Documentation", points: 20, Icon: FileText },
];

const CERT_TIERS = [
  { label: "AutoPrime Select", range: "70–79", color: "border-green-500/30 bg-green-500/5", badge: "bg-green-500/15 text-green-700 border-green-500/30", warranty: "No warranty", perks: ["130-point inspection","Verified documents","No structural damage"] },
  { label: "AutoPrime Assured", range: "80–89", color: "border-blue-500/30 bg-blue-500/5", badge: "bg-blue-500/15 text-blue-700 border-blue-500/30", warranty: "6-month warranty", perks: ["170-point inspection","6-month warranty","Service history verified","Engine & transmission OK"] },
  { label: "AutoPrime Assured+", range: "90–100", color: "border-purple-500/30 bg-purple-500/5 ring-1 ring-purple-500/20", badge: "bg-purple-500/15 text-purple-700 border-purple-500/30", warranty: "1-year warranty", perks: ["200-point inspection","1-year warranty included","Full service records","Paint depth verified","Free roadside assist"], topPick: true },
];

export default function HowItWorks() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-4 bg-blue-500/20 text-blue-300 border-blue-500/30">Transparent by Design</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">How AutoPrime Works</h1>
          <p className="text-slate-300 max-w-xl mx-auto text-lg">Every step — buying, selling, and inspection — is designed to be simple, transparent, and trustworthy.</p>
          <div className="flex gap-4 justify-center mt-8">
            <Link href="/cars"><Button size="lg" className="bg-blue-500 hover:bg-blue-600">Buy a Car</Button></Link>
            <Link href="/sell"><Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">Sell Your Car</Button></Link>
          </div>
        </div>
      </section>

      {/* How to Buy */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-3 bg-primary/10 text-primary border-primary/20">For Buyers</Badge>
            <h2 className="text-3xl font-bold mb-3">How to Buy a Car</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">From shortlisting to doorstep delivery — 4 simple steps.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {BUY_STEPS.map(({ icon: Icon, step, title, desc }) => (
              <div key={step} className="relative">
                <div className="bg-card border rounded-2xl p-6 h-full hover:shadow-md transition-shadow">
                  <div className="text-4xl font-black text-primary/10 mb-3">{step}</div>
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/cars"><Button>Browse Cars <ArrowRight className="w-4 h-4 ml-2" /></Button></Link>
          </div>
        </div>
      </section>

      {/* How to Sell */}
      <section className="py-20 bg-muted/40">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-3 bg-green-500/10 text-green-700 border-green-500/20">For Sellers</Badge>
            <h2 className="text-3xl font-bold mb-3">How to Sell Your Car</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">Get the best price in 7 days — guaranteed.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {SELL_STEPS.map(({ icon: Icon, step, title, desc }) => (
              <div key={step} className="bg-card border rounded-2xl p-6 hover:shadow-md transition-shadow">
                <div className="text-4xl font-black text-green-500/10 mb-3">{step}</div>
                <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="font-semibold mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/sell"><Button className="bg-green-600 hover:bg-green-700">Sell Your Car <ArrowRight className="w-4 h-4 ml-2" /></Button></Link>
          </div>
        </div>
      </section>

      {/* 200-Point Inspection */}
      <section className="py-20 bg-slate-950 text-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-3 bg-blue-500/20 text-blue-300 border-blue-500/30">Our Process</Badge>
            <h2 className="text-3xl font-bold mb-3">The 200-Point Inspection</h2>
            <p className="text-slate-300 max-w-lg mx-auto">Every car is evaluated across 6 major categories by our certified inspectors.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-3xl mx-auto mb-10">
            {INSPECT_STEPS.map(({ label, points, Icon }) => (
              <div key={label} className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center">
                <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-blue-500/15 text-blue-300 flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="font-semibold mb-1">{label}</div>
                <div className="text-sm text-slate-400">{points} points</div>
              </div>
            ))}
          </div>
          <div className="text-center">
            <Link href="/cars?isCertified=true">
              <Button className="bg-blue-500 hover:bg-blue-600">View Certified Cars</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Certification tiers */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-3 bg-primary/10 text-primary border-primary/20">Quality Tiers</Badge>
            <h2 className="text-3xl font-bold mb-3">3 Levels of Certification</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">Know exactly what you're getting with our transparent quality tiers.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {CERT_TIERS.map(({ label, range, color, badge, warranty, perks, topPick }) => (
              <div key={label} className={`relative border rounded-2xl p-6 ${color}`}>
                {topPick && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-purple-600 text-white text-xs font-bold px-3 py-1 rounded-full">Most Popular</div>}
                <div className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border mb-3 ${badge}`}>
                  <ShieldCheck className="w-3.5 h-3.5" />{label}
                </div>
                <div className="text-sm text-muted-foreground mb-1">Score: <span className="font-semibold text-foreground">{range}</span></div>
                <div className="text-sm text-muted-foreground mb-4 flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-amber-500" />{warranty}
                </div>
                <ul className="space-y-2">
                  {perks.map(perk => (
                    <li key={perk} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />{perk}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-3">Ready to Get Started?</h2>
          <p className="text-primary-foreground/80 mb-8">Buy or sell your next car with total confidence.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/cars"><Button size="lg" variant="secondary">Browse Cars</Button></Link>
            <Link href="/sell"><Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10">Sell My Car</Button></Link>
            <Link href="/locations"><Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10">Find a Hub</Button></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
