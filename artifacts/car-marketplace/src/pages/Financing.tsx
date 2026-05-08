import { useState } from "react";
import { useListFinancingOffers, useCalculateEmi } from "@workspace/api-client-react";
import { Zap, Shield, CheckCircle2, TrendingDown, Building2, ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "wouter";

const LOAN_TENURES = [12, 24, 36, 48, 60, 72, 84];

const HOW_IT_WORKS = [
  { step: "01", title: "Apply Online", desc: "Fill out a quick form — takes 5 minutes. No physical documents needed initially." },
  { step: "02", title: "Instant Pre-Approval", desc: "Our AI engine evaluates your profile and gives a pre-approval decision in under 20 minutes." },
  { step: "03", title: "Choose Your Car", desc: "Browse certified cars within your approved loan limit. The bank pays directly." },
  { step: "04", title: "Drive Away", desc: "Complete the documentation and drive away in your dream car the same day." },
];

const FAQS = [
  { q: "What is the minimum loan amount?", a: "The minimum auto loan amount is ₹50,000. Maximum varies by bank and your profile — typically up to ₹50L." },
  { q: "How long does the approval process take?", a: "Pre-approval takes under 20 minutes. Final approval after document submission is 24–48 hours." },
  { q: "What documents are required?", a: "PAN card, Aadhaar, salary slips (3 months) or ITR (2 years for self-employed), bank statements (6 months), and address proof." },
  { q: "Can I foreclose the loan early?", a: "Yes. Most of our partner banks allow foreclosure after 6 EMIs with a nominal fee of 2–3% on the outstanding amount." },
];

export default function Financing() {
  const [loanAmount, setLoanAmount] = useState(800000);
  const [tenure, setTenure] = useState(60);
  const [interestRate, setInterestRate] = useState(9.5);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const { data: offers, isLoading: loadingOffers } = useListFinancingOffers();

  const monthlyRate = interestRate / 12 / 100;
  const emi = Math.round(loanAmount * monthlyRate * Math.pow(1 + monthlyRate, tenure) / (Math.pow(1 + monthlyRate, tenure) - 1));
  const totalPayable = emi * tenure;
  const totalInterest = totalPayable - loanAmount;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative py-20 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1617469767227-0d49ca2e4eeb?w=1600&q=80')", backgroundSize: "cover", backgroundPosition: "center" }} />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl">
            <Badge className="mb-4 bg-blue-500/20 text-blue-300 border-blue-500/30">AutoPrime Financing</Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Your Dream Car, Your Budget</h1>
            <p className="text-slate-300 text-lg mb-8">Pre-approved auto loans from 8+ partner banks. Low interest rates, zero paperwork hassle, instant decisions.</p>
            <div className="flex flex-wrap gap-6">
              {[["7.5%", "Starting Rate p.a."], ["20 min", "Pre-Approval Time"], ["8+", "Partner Banks"], ["₹50L", "Max Loan Amount"]].map(([val, label]) => (
                <div key={label} className="text-center">
                  <div className="text-2xl font-bold text-white">{val}</div>
                  <div className="text-xs text-slate-400">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* EMI Calculator */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">EMI Calculator</h2>
            <p className="text-muted-foreground">Estimate your monthly payment instantly</p>
          </div>
          <div className="max-w-4xl mx-auto">
            <div className="bg-card border rounded-2xl p-8 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-8">
                  <div>
                    <div className="flex justify-between text-sm mb-3">
                      <span className="font-medium">Loan Amount</span>
                      <span className="font-bold text-primary">₹{(loanAmount / 100000).toFixed(1)}L</span>
                    </div>
                    <Slider min={50000} max={5000000} step={50000} value={[loanAmount]} onValueChange={([v]) => setLoanAmount(v)} data-testid="slider-loan-amount" />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1"><span>₹50K</span><span>₹50L</span></div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-3">
                      <span className="font-medium">Loan Tenure</span>
                      <span className="font-bold text-primary">{tenure} months</span>
                    </div>
                    <Slider min={12} max={84} step={12} value={[tenure]} onValueChange={([v]) => setTenure(v)} data-testid="slider-loan-tenure" />
                    <div className="flex justify-between text-xs text-muted-foreground mt-2">
                      {LOAN_TENURES.map(t => <span key={t} className={tenure === t ? "text-primary font-medium" : ""}>{t}m</span>)}
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-3">
                      <span className="font-medium">Interest Rate</span>
                      <span className="font-bold text-primary">{interestRate.toFixed(1)}% p.a.</span>
                    </div>
                    <Slider min={7} max={16} step={0.5} value={[interestRate]} onValueChange={([v]) => setInterestRate(v)} data-testid="slider-interest-rate" />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1"><span>7%</span><span>16%</span></div>
                  </div>
                </div>

                <div className="flex flex-col justify-between">
                  <div className="bg-gradient-to-br from-primary to-blue-600 text-white rounded-2xl p-6 text-center mb-4">
                    <div className="text-sm text-primary-foreground/70 mb-1">Monthly EMI</div>
                    <div className="text-5xl font-bold mb-1">₹{emi.toLocaleString()}</div>
                    <div className="text-sm text-primary-foreground/70">per month</div>
                  </div>
                  <div className="space-y-3">
                    {[
                      ["Loan Amount", `₹${(loanAmount / 100000).toFixed(1)}L`],
                      ["Total Interest", `₹${(totalInterest / 100000).toFixed(2)}L`],
                      ["Total Payable", `₹${(totalPayable / 100000).toFixed(1)}L`],
                    ].map(([label, value]) => (
                      <div key={label} className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{label}</span>
                        <span className="font-semibold">{value}</span>
                      </div>
                    ))}
                  </div>
                  <Link href="/cars">
                    <Button className="w-full mt-4" data-testid="button-apply-now">Apply Now <ArrowRight className="w-4 h-4 ml-2" /></Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Partner Banks */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">Our Banking Partners</h2>
            <p className="text-muted-foreground">Compare offers from 8+ leading banks and choose the best</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {loadingOffers
              ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-2xl" />)
              : (offers ?? []).map(offer => (
                  <div key={offer.id} className="bg-card border rounded-2xl p-6 hover:shadow-lg transition-all hover:border-primary/30 group" data-testid={`card-offer-${offer.id}`}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <Building2 className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{offer.bankName}</h3>
                        <Badge className="text-xs bg-green-500/10 text-green-600 border-green-500/20">Top Pick</Badge>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="bg-muted/50 rounded-xl p-3 text-center">
                        <div className="text-xl font-bold text-primary">{offer.interestRate}%</div>
                        <div className="text-xs text-muted-foreground">Interest p.a.</div>
                      </div>
                      <div className="bg-muted/50 rounded-xl p-3 text-center">
                        <div className="text-xl font-bold">{offer.maxTenure}m</div>
                        <div className="text-xs text-muted-foreground">Max Tenure</div>
                      </div>
                    </div>
                    <div className="space-y-1.5 mb-4">
                      {offer.features?.slice(0, 3).map((f: string) => (
                        <div key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                          <CheckCircle2 className="w-3 h-3 text-primary flex-shrink-0" />{f}
                        </div>
                      ))}
                    </div>
                    <Button variant="outline" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors" size="sm" data-testid={`button-apply-${offer.id}`}>
                      Apply for Loan
                    </Button>
                  </div>
                ))
            }
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-muted/40">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">How It Works</h2>
            <p className="text-muted-foreground">Simple, fast, and fully online</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map(({ step, title, desc }) => (
              <div key={step} className="relative text-center p-6">
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary">{step}</span>
                </div>
                <h3 className="font-semibold mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why AutoPrime Financing */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">Why Finance with AutoPrime?</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Zap, title: "Instant Decision", desc: "AI-powered underwriting gives you a pre-approval decision in under 20 minutes — no branch visits." },
              { icon: TrendingDown, title: "Best Rates", desc: "We negotiate on your behalf with 8+ banks to ensure you always get the lowest possible interest rate." },
              { icon: Shield, title: "Zero Prepayment Penalty", desc: "With most of our partner banks, you can repay early without any hidden charges after 6 EMIs." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-card border rounded-2xl p-6 text-center">
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-muted/40">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">FAQ</h2>
            <p className="text-muted-foreground">Common questions about AutoPrime Financing</p>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <div key={i} className="bg-card border rounded-xl overflow-hidden" data-testid={`faq-${i}`}>
                <button
                  className="w-full text-left px-6 py-4 font-medium flex items-center justify-between"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  {faq.q}
                  {openFaq === i ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                </button>
                {openFaq === i && <div className="px-6 py-4 border-t text-sm text-muted-foreground">{faq.a}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-3">Ready to Get Financed?</h2>
          <p className="text-primary-foreground/80 mb-8">Apply in 5 minutes. Get approved in 20. Drive away today.</p>
          <Link href="/cars"><Button size="lg" variant="secondary" data-testid="button-cta-browse">Browse Cars to Finance</Button></Link>
        </div>
      </section>
    </div>
  );
}
