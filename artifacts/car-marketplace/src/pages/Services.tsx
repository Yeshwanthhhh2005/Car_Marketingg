import { Link } from "wouter";
import { Wrench, Shield, Zap, FileText, RefreshCw, Car, Trash2, ArrowRight, CheckCircle2, Star, Clock, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const MAIN_SERVICES = [
  {
    icon: Wrench,
    title: "Car Servicing",
    desc: "Periodic maintenance, oil changes, brake service and more — at your doorstep or at our service centres.",
    color: "text-blue-600 bg-blue-500/10",
    badge: "Most Popular",
    badgeColor: "bg-blue-500/10 text-blue-700 border-blue-500/20",
    perks: ["Genuine spare parts", "Certified mechanics", "Doorstep pickup & drop", "Free multi-point check"],
    cta: "Book Service",
    href: "#",
  },
  {
    icon: Shield,
    title: "Car Insurance",
    desc: "Compare and buy comprehensive car insurance from 20+ insurers. Instant policy, cashless claims.",
    color: "text-green-600 bg-green-500/10",
    badge: "Save up to 40%",
    badgeColor: "bg-green-500/10 text-green-700 border-green-500/20",
    perks: ["Compare 20+ insurers", "Instant policy issuance", "Cashless claim network", "Zero depreciation add-on"],
    cta: "Get Quote",
    href: "#",
  },
  {
    icon: Star,
    title: "Extended Warranty",
    desc: "Extend your car's warranty coverage beyond the manufacturer period with our comprehensive plans.",
    color: "text-purple-600 bg-purple-500/10",
    badge: "New",
    badgeColor: "bg-purple-500/10 text-purple-700 border-purple-500/20",
    perks: ["1 to 3 year plans", "Engine & gearbox cover", "Roadside assistance", "Pan-India coverage"],
    cta: "View Plans",
    href: "#",
  },
  {
    icon: Zap,
    title: "FASTag Management",
    desc: "Buy, activate, and recharge your FASTag hassle-free. Works across all national highway toll plazas.",
    color: "text-amber-600 bg-amber-500/10",
    badge: null,
    badgeColor: "",
    perks: ["Instant activation", "Auto-recharge option", "24/7 balance tracking", "All banks supported"],
    cta: "Manage FASTag",
    href: "#",
  },
  {
    icon: FileText,
    title: "eChallan Check & Pay",
    desc: "Check pending traffic challans linked to your vehicle's registration number and pay them instantly.",
    color: "text-rose-600 bg-rose-500/10",
    badge: null,
    badgeColor: "",
    perks: ["Instant challan lookup", "Pay online securely", "Get NOC certificate", "All cities supported"],
    cta: "Check Challans",
    href: "#",
  },
  {
    icon: RefreshCw,
    title: "RC Transfer Assistance",
    desc: "We handle the complete RC transfer process for you — paperwork, RTO visits, and delivery of the new RC.",
    color: "text-cyan-600 bg-cyan-500/10",
    badge: null,
    badgeColor: "",
    perks: ["End-to-end handling", "Dedicated agent", "Status updates via SMS", "Typically 15–20 days"],
    cta: "Start Transfer",
    href: "#",
  },
  {
    icon: Car,
    title: "Roadside Assistance",
    desc: "24/7 emergency assistance for tyre puncture, battery jumpstart, towing, and fuel delivery.",
    color: "text-indigo-600 bg-indigo-500/10",
    badge: null,
    badgeColor: "",
    perks: ["24/7 availability", "Pan-India network", "Average response < 30 min", "All car types covered"],
    cta: "Get Assistance",
    href: "#",
  },
  {
    icon: Trash2,
    title: "Scrap Your Car",
    desc: "Retiring an old vehicle? Get a fair price for your scrap car with our certified scrapping service.",
    color: "text-slate-600 bg-slate-500/10",
    badge: null,
    badgeColor: "",
    perks: ["Fair market pricing", "Free vehicle pickup", "Official scrapping certificate", "Deregistration handled"],
    cta: "Get Scrap Value",
    href: "#",
  },
];

const QUICK_TOOLS = [
  { label: "Check RC Status", icon: Car,      href: "#" },
  { label: "PUC Certificate",  icon: FileText, href: "#" },
  { label: "Loan NOC",         icon: Shield,   href: "#" },
  { label: "Duplicate RC",     icon: RefreshCw,href: "#" },
];

export default function Services() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-950 to-blue-950 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-4 bg-blue-500/20 text-blue-300 border-blue-500/30">One-stop Solution</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Car Services, Simplified</h1>
          <p className="text-slate-300 max-w-xl mx-auto text-lg mb-8">
            Everything your car needs — servicing, insurance, FASTag, challans, RC transfer and more — all in one place.
          </p>
          <div className="flex flex-wrap gap-3 justify-center text-sm text-slate-400">
            {["Certified Mechanics", "Genuine Parts", "Doorstep Service", "24/7 Support"].map(tag => (
              <div key={tag} className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-full px-3 py-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-400" /> {tag}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick tools strip */}
      <section className="py-5 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap gap-3 justify-center">
            {QUICK_TOOLS.map(({ label, icon: Icon, href }) => (
              <a key={label} href={href} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 transition-colors rounded-full px-4 py-2 text-sm font-medium">
                <Icon className="w-4 h-4" /> {label}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Services grid */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {MAIN_SERVICES.map(({ icon: Icon, title, desc, color, badge, badgeColor, perks, cta, href }) => (
              <div key={title} className="bg-card border rounded-2xl p-6 hover:shadow-lg transition-shadow flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  {badge && (
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${badgeColor}`}>
                      {badge}
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-base mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed flex-1">{desc}</p>
                <ul className="space-y-1.5 mb-5">
                  {perks.map(perk => (
                    <li key={perk} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" /> {perk}
                    </li>
                  ))}
                </ul>
                <a href={href}>
                  <Button variant="outline" size="sm" className="w-full">
                    {cta} <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </Button>
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Service promise */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold mb-2">The AutoPrime Service Promise</h2>
            <p className="text-muted-foreground">Why 18,500+ customers trust us with their cars</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              [Clock, "Quick Turnaround", "Most services completed within 24 hours"],
              [Shield, "Certified Partners", "All workshops are AutoPrime-certified"],
              [CheckCircle2, "Genuine Parts", "OEM-grade spare parts, always"],
              [Phone, "24/7 Support", "Call us anytime at 1800-202-6465"],
            ].map(([Icon, title, desc]: any) => (
              <div key={title} className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-sm mb-1">{title}</h3>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold mb-3">Need help choosing a service?</h2>
          <p className="text-primary-foreground/80 mb-6">Our team is available Mon–Sat, 9 AM – 7 PM</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href="tel:18002026465">
              <Button size="lg" variant="secondary">
                <Phone className="w-4 h-4 mr-2" /> 1800-202-6465
              </Button>
            </a>
            <Link href="/cars">
              <Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10">
                Browse Cars
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
