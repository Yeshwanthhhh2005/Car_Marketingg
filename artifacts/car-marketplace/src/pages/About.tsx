import { Link } from "wouter";
import { Shield, Users, Car, TrendingUp, Award, Globe, Heart, Zap, ArrowRight, CheckCircle2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const TEAM = [
  { name: "Arjun Mehta", role: "Co-Founder & CEO", bio: "Ex-McKinsey. 12 years in automotive & consumer tech. IIT Bombay, ISB Hyderabad.", avatar: "AM" },
  { name: "Priya Venkatesh", role: "Co-Founder & CTO", bio: "Previously at Google & Ola. Built AI systems at scale. IIT Madras, Stanford MS.", avatar: "PV" },
  { name: "Rohan Kapoor", role: "Chief Revenue Officer", bio: "15 years in auto industry. Former Country Head at CarTrade. IIM Ahmedabad.", avatar: "RK" },
  { name: "Sneha Joshi", role: "VP – Customer Experience", bio: "Obsessed with NPS. Built support teams at Flipkart and Nykaa. XLRI Jamshedpur.", avatar: "SJ" },
];

const MILESTONES = [
  { year: "2018", event: "AutoPrime founded in Bengaluru with 3 engineers and a dream to fix India's broken used car market." },
  { year: "2019", event: "Launched 200-point inspection program. First 500 certified cars sold across Bengaluru & Pune." },
  { year: "2020", event: "Expanded to 8 cities. Crossed ₹100 Cr GMV. Launched AI-powered instant valuation." },
  { year: "2021", event: "Series B funding of ₹220 Cr. Launched AutoPrime Finance with 8 banking partners." },
  { year: "2022", event: "18 cities. 24 Car Hubs. 1 lakh+ cars inspected. Launched 3-tier certification system." },
  { year: "2023", event: "18,500+ happy customers. Named India's Most Trusted Used Car Platform by Economic Times." },
];

const STATS = [
  { value: "18,500+", label: "Happy Customers" },
  { value: "1L+", label: "Cars Inspected" },
  { value: "18", label: "Cities" },
  { value: "4.8★", label: "Average Rating" },
];

const VALUES = [
  { icon: Shield, title: "Trust First", desc: "Every claim we make is backed by data. Every car we sell is backed by our inspection report." },
  { icon: Heart, title: "Customer Obsessed", desc: "We measure success by your satisfaction, not our margin. That's why we have a 7-day return policy." },
  { icon: Zap, title: "Tech Driven", desc: "AI valuation, machine learning inspection scores, and real-time market data — we use tech to level the playing field." },
  { icon: Globe, title: "Pan-India Scale", desc: "From Kochi to Chandigarh, our network of hubs and certified inspectors covers every major city." },
];

export default function About() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-950 to-blue-950 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-4 bg-blue-500/20 text-blue-300 border-blue-500/30">Our Story</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-5 max-w-2xl mx-auto">We're on a Mission to Make Used Car Buying Honest</h1>
          <p className="text-slate-300 max-w-2xl mx-auto text-lg leading-relaxed">
            AutoPrime was born from frustration. Our founders spent 3 months trying to buy a reliable used car in Bengaluru — and found nothing but hidden problems, pushy dealers, and zero transparency. So they built what didn't exist.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
            <Link href="/cars"><Button size="lg" variant="secondary">Browse Our Cars</Button></Link>
            <Link href="/how-it-works"><Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">How It Works</Button></Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-10 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {STATS.map(s => (
              <div key={s.label}><div className="text-3xl font-bold">{s.value}</div><div className="text-primary-foreground/70 text-sm mt-1">{s.label}</div></div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">What We Stand For</h2>
            <p className="text-muted-foreground">The principles that guide every decision we make</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map(v => (
              <div key={v.title} className="bg-card border rounded-2xl p-6 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4"><v.icon className="w-6 h-6 text-primary" /></div>
                <h3 className="font-bold mb-2">{v.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Journey timeline */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">Our Journey</h2>
            <p className="text-muted-foreground">From a 3-person startup to India's most trusted used car platform</p>
          </div>
          <div className="relative">
            <div className="absolute left-[72px] top-0 bottom-0 w-px bg-border" />
            <div className="space-y-8">
              {MILESTONES.map(m => (
                <div key={m.year} className="flex gap-6">
                  <div className="w-16 flex-shrink-0 text-right">
                    <span className="text-sm font-bold text-primary bg-primary/10 px-2 py-1 rounded-lg">{m.year}</span>
                  </div>
                  <div className="flex-shrink-0 w-px relative">
                    <div className="absolute top-1.5 -left-1.5 w-3 h-3 rounded-full bg-primary border-2 border-background" />
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed pt-0.5">{m.event}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">Leadership Team</h2>
            <p className="text-muted-foreground">The people building AutoPrime</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TEAM.map(m => (
              <div key={m.name} className="bg-card border rounded-2xl p-6 text-center">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold text-xl mx-auto mb-4">{m.avatar}</div>
                <h3 className="font-bold mb-0.5">{m.name}</h3>
                <p className="text-xs text-primary font-medium mb-3">{m.role}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{m.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Investors / Press */}
      <section className="py-14 bg-background border-b">
        <div className="container mx-auto px-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-6">Backed by leading investors & covered by</p>
          <div className="flex flex-wrap items-center justify-center gap-8 text-muted-foreground font-semibold text-sm">
            {["Sequoia India", "Tiger Global", "Economic Times", "NDTV", "Inc42", "YourStory", "Business Standard", "Mint"].map(n => (
              <span key={n} className="opacity-50 hover:opacity-100 transition-opacity">{n}</span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold mb-3">Join 18,500+ Happy Customers</h2>
          <p className="text-primary-foreground/80 mb-6">Buy or sell your next car with complete transparency.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/cars"><Button size="lg" variant="secondary">Browse Certified Cars</Button></Link>
            <Link href="/sell"><Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">Sell My Car</Button></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
