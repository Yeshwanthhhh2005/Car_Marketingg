import { Link } from "wouter";
import {
  ShieldCheck, BadgeCheck, RotateCcw, Wrench, Phone, FileCheck,
  CheckCircle2, XCircle, ArrowRight, Cog, Zap, Disc3, Car, AirVent,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Plan = {
  id: string;
  label: string;
  tagline: string;
  duration: string;
  km: string;
  highlight: boolean;
  accent: string;
  badge: string;
  covers: { Icon: typeof Cog; label: string }[];
  features: string[];
};

const PLANS: Plan[] = [
  {
    id: "comprehensive",
    label: "Comprehensive",
    tagline: "Bumper-to-bumper for the first 90 days",
    duration: "90 days",
    km: "or 3,000 km",
    highlight: true,
    accent: "border-primary/30 ring-1 ring-primary/15 bg-primary/[0.03]",
    badge: "bg-primary/15 text-primary border-primary/30",
    covers: [
      { Icon: Cog, label: "Engine" },
      { Icon: Cog, label: "Transmission" },
      { Icon: Car, label: "Steering" },
      { Icon: Disc3, label: "Braking" },
      { Icon: AirVent, label: "Air conditioning" },
      { Icon: Zap, label: "Electricals" },
    ],
    features: [
      "Unlimited claims within the 90-day window",
      "Network of 200+ authorised service centres",
      "Free pickup-and-drop for warranty work",
      "Replacement parts covered up to claim limit",
      "Roadside assistance bundled",
    ],
  },
  {
    id: "powertrain",
    label: "Powertrain",
    tagline: "Drivetrain protection for the full year",
    duration: "365 days",
    km: "or 12,000 km",
    highlight: false,
    accent: "border-slate-200 bg-card",
    badge: "bg-slate-200/60 text-slate-700 border-slate-300",
    covers: [
      { Icon: Cog, label: "Engine block" },
      { Icon: Cog, label: "Transmission" },
      { Icon: Disc3, label: "Differential" },
    ],
    features: [
      "Engine seals, internals, and head",
      "Transmission gears, clutch hardware, torque converter",
      "Up to two claims during the term",
      "Free annual diagnostic check",
    ],
  },
];

const PROCESS = [
  { Icon: Phone, title: "Raise a claim", desc: "Call our 24/7 support line or open a ticket from your dashboard." },
  { Icon: FileCheck, title: "Quick verification", desc: "We confirm coverage from your purchase record — no paperwork hunting." },
  { Icon: Wrench, title: "Repair at network garage", desc: "Drop the car at any authorised centre or schedule a free pickup." },
  { Icon: BadgeCheck, title: "Zero out-of-pocket", desc: "Approved claims are settled directly with the service centre." },
];

const EXCLUSIONS = [
  "Damage from accidents, collisions, or natural disasters (covered under insurance)",
  "Regular wear-and-tear items: tyres, brake pads, wiper blades, bulbs",
  "Scheduled maintenance: oil changes, filters, coolant flushes",
  "Aftermarket modifications or non-OEM parts",
  "Damage from racing, off-roading, or commercial use",
];

const FAQS = [
  { q: "When does the warranty start?", a: "On the date of delivery. The clock starts the moment the car is in your driveway, not when you book." },
  { q: "Can I transfer the warranty if I sell the car?", a: "Yes — the warranty is tied to the vehicle, not the owner, and transfers with the RC for the remainder of the active term." },
  { q: "Where can I get warranty work done?", a: "Any AutoPrime-authorised service centre. We have 200+ network garages across 80+ cities." },
  { q: "Is there a claim limit?", a: "Comprehensive is unlimited claims within the window. Powertrain allows up to two major claims during the term." },
  { q: "Can I extend the warranty?", a: "Extended warranty packs are offered at checkout and during the first 30 days post-delivery. Pricing depends on the car's age, model, and odometer." },
];

export default function Warranty() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-4 bg-emerald-500/20 text-emerald-300 border-emerald-500/30">
            <ShieldCheck className="w-3.5 h-3.5 mr-1.5" /> Included with every Assured car
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Warranty You Can Actually Use</h1>
          <p className="text-slate-300 max-w-2xl mx-auto text-lg">
            Two layers of cover, included free with every Assured purchase: bumper-to-bumper for the first 90 days,
            powertrain for the full year. No deductibles, no claim-cap surprises.
          </p>
        </div>
      </section>

      {/* Plans */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-2">What's Covered</h2>
            <p className="text-muted-foreground">Both plans run in parallel — the comprehensive layer sits on top of the powertrain layer.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {PLANS.map((p) => (
              <div key={p.id} className={`rounded-2xl border-2 p-7 relative ${p.accent}`}>
                {p.highlight && (
                  <div className="absolute -top-3 left-7">
                    <Badge className="bg-primary text-primary-foreground border-0 text-xs px-2.5 py-1">Included free</Badge>
                  </div>
                )}
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <h3 className="text-xl font-bold">{p.label}</h3>
                    <p className="text-sm text-muted-foreground">{p.tagline}</p>
                  </div>
                  <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full border ${p.badge}`}>
                    <ShieldCheck className="w-3 h-3" />Active
                  </span>
                </div>

                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{p.duration}</span>
                  <span className="text-sm text-muted-foreground">{p.km}</span>
                </div>

                <div className="mt-6">
                  <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">Covers</div>
                  <div className="grid grid-cols-3 gap-3">
                    {p.covers.map(({ Icon, label }) => (
                      <div key={label} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-muted/40 text-center">
                        <Icon className="w-4 h-4 text-primary" />
                        <span className="text-[11px] font-medium leading-tight">{label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <ul className="mt-6 space-y-2">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><RotateCcw className="w-4 h-4 text-emerald-600" />5-day money-back guarantee — return within 5 days, no questions.</span>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="py-20 bg-muted/40">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-2">How a Claim Works</h2>
            <p className="text-muted-foreground">Four steps. No paperwork chase.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS.map(({ Icon, title, desc }, i) => (
              <div key={title} className="relative">
                <div className="bg-card border rounded-2xl p-6 h-full hover:shadow-md transition-shadow">
                  <div className="text-4xl font-black text-primary/10 mb-3">{String(i + 1).padStart(2, "0")}</div>
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Exclusions */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">What's Not Covered</h2>
            <p className="text-muted-foreground">Being upfront about exclusions so there are no surprises later.</p>
          </div>
          <ul className="space-y-3">
            {EXCLUSIONS.map((e) => (
              <li key={e} className="flex items-start gap-3 p-4 rounded-xl bg-muted/30 border">
                <XCircle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
                <span className="text-sm">{e}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-muted/40">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">FAQs</h2>
            <p className="text-muted-foreground">Quick answers to the questions buyers ask most.</p>
          </div>
          <div className="space-y-3">
            {FAQS.map(({ q, a }) => (
              <details key={q} className="group bg-card border rounded-2xl overflow-hidden">
                <summary className="cursor-pointer list-none p-5 flex items-center justify-between gap-3">
                  <span className="flex items-center gap-3 font-semibold">
                    <HelpCircle className="w-4 h-4 text-primary flex-shrink-0" />
                    {q}
                  </span>
                  <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0 transition-transform group-open:rotate-90" />
                </summary>
                <div className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed">{a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-br from-blue-950 to-slate-950 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-3">Every Assured car ships with both plans active</h2>
          <p className="text-slate-300 max-w-xl mx-auto mb-6">No add-on charges. No fine print. Look for the Assured badge when browsing.</p>
          <Link href="/cars?isCertified=true">
            <Button size="lg" className="bg-blue-500 hover:bg-blue-600">
              Browse Assured Cars <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
