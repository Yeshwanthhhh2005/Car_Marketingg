import { useState } from "react";
import { Link } from "wouter";
import { ChevronDown, Search, Phone, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const FAQ_DATA = [
  {
    category: "Buying a Car",
    items: [
      { q: "How does AutoPrime's inspection work?", a: "Every car on AutoPrime goes through a comprehensive 200-point inspection carried out by a certified AutoPrime inspector. The inspection covers 6 major categories: Engine & Drivetrain (50 points), Electrical Systems (30 points), Exterior & Body (40 points), Interior & Comfort (30 points), Tyres & Brakes (30 points), and Documentation (20 points). The car receives a numeric score (0–100) and is certified as Select (70–79), Assured (80–89), or Assured+ (90–100). The full inspection report is available on each car's detail page." },
      { q: "What does AutoPrime Assured vs Assured+ mean?", a: "AutoPrime Select (70–79) is a verified car with basic documentation check and 130+ point inspection. AutoPrime Assured (80–89) goes further with 170+ point inspection, 6-month warranty, service history verification, and engine & transmission certification. AutoPrime Assured+ (90–100) is our highest tier — 200-point inspection, 1-year warranty, full service records, paint depth verification, and free roadside assistance for 1 year. Each car's detail page shows exactly which tier it belongs to." },
      { q: "Can I test drive a car before buying?", a: "Yes! You can book a free test drive either at one of our Car Hubs or at your home (doorstep test drive). During the test drive, an AutoPrime representative will walk you through the inspection report and answer any questions. To book, go to the car's detail page and select a date and time in the Test Drive section." },
      { q: "Is there a return policy?", a: "Yes, every car bought on AutoPrime comes with a 7-day return guarantee. If you're not satisfied for any reason within 7 days of delivery, we'll pick up the car and issue a full refund — no questions asked. The car should be in the same condition as delivered, with no additional damage." },
      { q: "How does the RC transfer work?", a: "AutoPrime handles the complete RC transfer process after you purchase a car. Our team manages all paperwork, RTO visits, and coordination. The transferred RC is delivered to your address. This typically takes 15–20 working days. We send you SMS/email updates at every step." },
      { q: "What payment methods are accepted?", a: "We accept bank transfer (NEFT/RTGS/IMPS), UPI, and cheque for the car purchase amount. If you're financing through AutoPrime, the disbursement is handled directly by the bank partner. We do not accept cash for car purchases." },
    ],
  },
  {
    category: "Selling a Car",
    items: [
      { q: "How long does selling my car take?", a: "Once you submit your car details and complete the free home inspection, we typically make a final offer within 24 hours. If you accept, payment is transferred to your bank account within 7 business days. The complete end-to-end process from first inquiry to payment usually takes 7–10 days." },
      { q: "How is my car's value calculated?", a: "Our AI valuation engine analyses real-time market data from 18 cities, recent transaction prices for your make and model, your car's age, kilometres driven, fuel type, transmission, service history, and current market demand. The result is an estimated value with a min–max range and a market trend indicator (rising/falling/stable). This is a preliminary estimate; the final offer is made after the physical inspection." },
      { q: "Is the home inspection really free?", a: "Yes, completely free. A certified AutoPrime inspector visits your address at a time of your choice (morning/afternoon/evening), conducts the full 200-point inspection on your car, and presents a guaranteed final offer on the spot. There's no obligation to accept." },
      { q: "What documents do I need to sell?", a: "You need: RC Book (original), current Insurance Certificate, PUC Certificate (valid), Service Records (if available), both sets of car keys, and NOC from the bank if the car has an active loan. Our team will guide you through the documentation process." },
    ],
  },
  {
    category: "Financing",
    items: [
      { q: "How do I get a car loan through AutoPrime?", a: "Go to the Finance page, use our EMI Calculator to estimate your monthly payment, then click 'Apply Now'. You'll fill a short form (takes 5 minutes). Our system runs an instant AI-based credit assessment and gives you a pre-approval in under 20 minutes. You then choose a car within your approved limit and the bank disburses the loan directly." },
      { q: "What interest rate can I expect?", a: "Rates start at 7.5% p.a. depending on your credit profile, income, loan tenure, and the bank's current rates. AutoPrime has negotiated special rates with 8+ partner banks. The best rates are typically available to salaried individuals with a CIBIL score above 750." },
      { q: "What documents are needed for a loan?", a: "PAN Card, Aadhaar Card, last 3 months salary slips (or 2 years ITR for self-employed), last 6 months bank statements, and address proof. For some banks, additional documents may be needed. Our team will inform you of any specific requirements." },
      { q: "Can I foreclose the loan early?", a: "Yes. AutoPrime Finance has zero prepayment penalty after the first 6 EMIs. You can foreclose the entire loan or make part-prepayments without any charges after the lock-in period." },
    ],
  },
  {
    category: "Services & Tools",
    items: [
      { q: "What is the RC Status Check tool?", a: "Our RC Status Check tool fetches real-time data from VAHAN (Ministry of Road Transport & Highways) and shows you the complete registration details of any vehicle — owner name, insurance status, PUC validity, hypothecation details, and whether the vehicle is blacklisted. Useful when inspecting a used car before buying." },
      { q: "What is the eChallan tool?", a: "The eChallan tool lets you check if a vehicle has any pending traffic challans and pay them online instantly. When buying a used car, always check for pending challans using the registration number — unpaid challans transfer to the new owner." },
      { q: "Does AutoPrime offer extended warranty?", a: "Yes. Our AutoPrime Shield extended warranty plans cover 1 to 3 years and include engine & gearbox coverage, roadside assistance, and pan-India coverage. Plans are available on the Services page. We recommend getting extended warranty when buying an Assured or Assured+ certified car." },
    ],
  },
];

export default function Faq() {
  const [openItem, setOpenItem] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = ["All", ...FAQ_DATA.map(c => c.category)];

  const filtered = FAQ_DATA.map(section => ({
    ...section,
    items: section.items.filter(item =>
      (activeCategory === "All" || section.category === activeCategory) &&
      (!search || item.q.toLowerCase().includes(search.toLowerCase()) || item.a.toLowerCase().includes(search.toLowerCase()))
    ),
  })).filter(s => s.items.length > 0);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-950 to-blue-950 text-white py-14">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-4 bg-blue-500/20 text-blue-300 border-blue-500/30">Help Center</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Frequently Asked Questions</h1>
          <p className="text-slate-300 max-w-xl mx-auto mb-8">Find answers to the most common questions about buying, selling, and financing cars on AutoPrime.</p>
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search your question..."
              className="w-full pl-10 pr-4 py-3 text-sm bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-white/30"
            />
          </div>
        </div>
      </section>

      {/* Category filter */}
      <section className="py-5 bg-background border-b sticky top-16 z-20">
        <div className="container mx-auto px-4">
          <div className="flex gap-2 overflow-x-auto pb-0.5">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${activeCategory === cat ? "bg-primary text-primary-foreground border-primary" : "hover:border-primary hover:text-primary"}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12 max-w-3xl">
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <Search className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>No results found for "{search}". Try different keywords or <button onClick={() => setSearch("")} className="text-primary underline">clear the search</button>.</p>
          </div>
        ) : (
          <div className="space-y-10">
            {filtered.map(section => (
              <div key={section.category}>
                <h2 className="text-lg font-bold mb-4 text-primary">{section.category}</h2>
                <div className="space-y-2">
                  {section.items.map((item, i) => {
                    const key = `${section.category}-${i}`;
                    const isOpen = openItem === key;
                    return (
                      <div key={key} className="bg-card border rounded-xl overflow-hidden">
                        <button
                          onClick={() => setOpenItem(isOpen ? null : key)}
                          className="w-full flex items-center justify-between px-5 py-4 text-left gap-4 hover:bg-muted/30 transition-colors"
                        >
                          <span className="font-medium text-sm">{item.q}</span>
                          <ChevronDown className={`w-4 h-4 text-muted-foreground flex-shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                        </button>
                        {isOpen && (
                          <div className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed border-t pt-4">
                            {item.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Still need help */}
        <div className="mt-14 bg-muted/30 border rounded-2xl p-8 text-center">
          <h2 className="text-xl font-bold mb-2">Still have questions?</h2>
          <p className="text-muted-foreground mb-6">Our support team is available Mon–Sat, 9 AM–7 PM</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href="tel:18002026465">
              <Button variant="outline" size="lg"><Phone className="w-4 h-4 mr-2" /> 1800-202-6465</Button>
            </a>
            <Link href="/contact">
              <Button size="lg"><MessageSquare className="w-4 h-4 mr-2" /> Send a Message</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
