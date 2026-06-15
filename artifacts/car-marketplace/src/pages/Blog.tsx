import { useState } from "react";
import { Link } from "wouter";
import {
  Clock, Tag, ArrowRight, Search, TrendingUp, Car, BarChart3, Fuel,
  IndianRupee, Zap, Wrench, TrendingUp as TrendUp, Battery, FileText,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Article = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  date: string;
  Icon: LucideIcon;
  cover: string;
  featured: boolean;
  tags: string[];
};

const ARTICLES: Article[] = [
  {
    id: 1, slug: "how-to-buy-used-car-india-2024",
    title: "The Complete Guide to Buying a Used Car in India (2024)",
    excerpt: "Everything you need to know — from shortlisting models to final paperwork. A step-by-step guide for first-time buyers navigating India's used car market.",
    category: "Buying Guide", readTime: "8 min", date: "Apr 28, 2024",
    Icon: Car, cover: "from-blue-500/20 via-blue-500/10 to-transparent text-blue-600",
    featured: true, tags: ["Buying", "First Time", "Tips"],
  },
  {
    id: 2, slug: "maruti-vs-hyundai-used-car",
    title: "Maruti vs Hyundai — Which Brand Holds Value Better in the Used Market?",
    excerpt: "We analyzed 1,200+ transactions to understand depreciation curves, spare part costs, and resale demand across India's two top-selling brands.",
    category: "Brand Analysis", readTime: "6 min", date: "Apr 20, 2024",
    Icon: BarChart3, cover: "from-violet-500/20 via-violet-500/10 to-transparent text-violet-600",
    featured: true, tags: ["Maruti", "Hyundai", "Depreciation"],
  },
  {
    id: 3, slug: "petrol-vs-diesel-2024",
    title: "Petrol vs Diesel in 2024: Which Makes More Sense to Buy Used?",
    excerpt: "Fuel prices, running cost, resale value, and long-term ownership costs compared across petrol and diesel variants of popular cars.",
    category: "Buying Guide", readTime: "5 min", date: "Apr 14, 2024",
    Icon: Fuel, cover: "from-amber-500/20 via-amber-500/10 to-transparent text-amber-700",
    featured: false, tags: ["Petrol", "Diesel", "Cost"],
  },
  {
    id: 4, slug: "emi-trap-car-loans",
    title: "The EMI Trap: 7 Things Dealers Don't Tell You About Car Loans",
    excerpt: "Hidden processing fees, mandatory insurance add-ons, and prepayment clauses that can cost you lakhs over the loan tenure.",
    category: "Finance", readTime: "7 min", date: "Apr 10, 2024",
    Icon: IndianRupee, cover: "from-emerald-500/20 via-emerald-500/10 to-transparent text-emerald-600",
    featured: false, tags: ["Finance", "EMI", "Loans"],
  },
  {
    id: 5, slug: "electric-car-used-market",
    title: "Should You Buy a Used Electric Car in India? The Honest Answer",
    excerpt: "Battery health, warranty transfer, charging infrastructure, and resale value — a balanced look at used EVs for Indian buyers in 2024.",
    category: "Electric Vehicles", readTime: "9 min", date: "Apr 5, 2024",
    Icon: Zap, cover: "from-cyan-500/20 via-cyan-500/10 to-transparent text-cyan-600",
    featured: true, tags: ["EV", "Electric", "Battery"],
  },
  {
    id: 6, slug: "inspection-checklist-used-car",
    title: "25-Point Inspection Checklist Before Buying Any Used Car",
    excerpt: "Don't get stuck with a lemon. This checklist covers everything from underbody rust to test drive red flags that even mechanics often miss.",
    category: "Buying Guide", readTime: "5 min", date: "Mar 30, 2024",
    Icon: Wrench, cover: "from-slate-500/20 via-slate-500/10 to-transparent text-slate-600",
    featured: false, tags: ["Inspection", "Checklist", "Tips"],
  },
  {
    id: 7, slug: "sell-car-best-price",
    title: "How to Sell Your Car at the Best Price: A Practical Guide",
    excerpt: "Timing, documentation, pricing strategy, and negotiation tactics that consistently get sellers 8–12% above average market rates.",
    category: "Selling Guide", readTime: "6 min", date: "Mar 22, 2024",
    Icon: TrendUp, cover: "from-rose-500/20 via-rose-500/10 to-transparent text-rose-600",
    featured: false, tags: ["Selling", "Pricing", "Tips"],
  },
  {
    id: 8, slug: "tata-nexon-ev-long-term",
    title: "Tata Nexon EV: 2-Year Ownership Report — The Real Numbers",
    excerpt: "We tracked a Nexon EV owner for 24 months — actual running costs, charging bills, service expenses, and what they'd do differently.",
    category: "Electric Vehicles", readTime: "10 min", date: "Mar 15, 2024",
    Icon: Battery, cover: "from-teal-500/20 via-teal-500/10 to-transparent text-teal-600",
    featured: false, tags: ["Tata", "Nexon EV", "Ownership"],
  },
  {
    id: 9, slug: "rc-transfer-guide-india",
    title: "RC Transfer After Buying a Used Car: Step-by-Step Process (2024)",
    excerpt: "Forms, fees, RTO visits, timelines, and how to avoid common mistakes that delay RC transfer by weeks.",
    category: "Legal & Docs", readTime: "7 min", date: "Mar 8, 2024",
    Icon: FileText, cover: "from-indigo-500/20 via-indigo-500/10 to-transparent text-indigo-600",
    featured: false, tags: ["RC Transfer", "Legal", "Docs"],
  },
];

const CATEGORIES = ["All", "Buying Guide", "Selling Guide", "Finance", "Brand Analysis", "Electric Vehicles", "Legal & Docs"];

export default function Blog() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = ARTICLES.filter(a =>
    (activeCategory === "All" || a.category === activeCategory) &&
    (!search || a.title.toLowerCase().includes(search.toLowerCase()) || a.tags.some(t => t.toLowerCase().includes(search.toLowerCase())))
  );
  const featured = filtered.filter(a => a.featured).slice(0, 3);
  const rest = filtered.filter(a => !a.featured || filtered.indexOf(a) >= 3);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-950 to-blue-950 text-white py-14">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-4 bg-blue-500/20 text-blue-300 border-blue-500/30">Knowledge Hub</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">AutoPrime Blog</h1>
          <p className="text-slate-300 max-w-xl mx-auto mb-8">Car buying guides, market insights, ownership reports and more — written by India's used car experts.</p>
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search articles..."
              className="w-full pl-10 pr-4 py-3 text-sm bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-white/30"
            />
          </div>
        </div>
      </section>

      {/* Category filter */}
      <section className="py-5 bg-background border-b sticky top-16 z-20">
        <div className="container mx-auto px-4">
          <div className="flex gap-2 overflow-x-auto pb-0.5">
            {CATEGORIES.map(cat => (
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

      <div className="container mx-auto px-4 py-12">
        {/* Featured */}
        {featured.length > 0 && !search && activeCategory === "All" && (
          <div className="mb-12">
            <div className="flex items-center gap-2 mb-5"><TrendingUp className="w-4 h-4 text-primary" /><h2 className="font-bold">Featured Articles</h2></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featured.map(a => (
                <div key={a.id} className="bg-card border rounded-2xl overflow-hidden hover:shadow-lg transition-shadow group cursor-pointer">
                  <div className={`h-40 bg-gradient-to-br ${a.cover} flex items-center justify-center`}>
                    <a.Icon className="w-14 h-14 opacity-80 group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="secondary" className="text-xs">{a.category}</Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" />{a.readTime}</span>
                    </div>
                    <h3 className="font-bold text-base leading-snug mb-2 group-hover:text-primary transition-colors">{a.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{a.excerpt}</p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{a.date}</span>
                      <span className="text-primary font-medium flex items-center gap-1">Read more <ArrowRight className="w-3 h-3" /></span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All articles grid */}
        <div>
          <h2 className="font-bold mb-5">{search ? `Results for "${search}"` : activeCategory === "All" ? "All Articles" : activeCategory} <span className="text-muted-foreground font-normal text-sm">({filtered.length})</span></h2>
          {filtered.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <Search className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>No articles found. Try a different search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(search || activeCategory !== "All" ? filtered : rest).map(a => (
                <div key={a.id} className="bg-card border rounded-2xl overflow-hidden hover:shadow-md transition-shadow group cursor-pointer">
                  <div className={`h-32 bg-gradient-to-br ${a.cover} flex items-center justify-center`}>
                    <a.Icon className="w-10 h-10 opacity-80 group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="secondary" className="text-xs">{a.category}</Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" />{a.readTime}</span>
                    </div>
                    <h3 className="font-semibold text-sm leading-snug mb-2 group-hover:text-primary transition-colors">{a.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{a.excerpt}</p>
                    <div className="flex flex-wrap gap-1">
                      {a.tags.map(t => <span key={t} className="text-[10px] bg-muted px-2 py-0.5 rounded-full text-muted-foreground">#{t}</span>)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
