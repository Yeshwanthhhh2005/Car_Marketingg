import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import {
  Menu, X, Car, Heart, User, MapPin, Phone, ChevronDown, Search,
  MoreHorizontal, Shield, Wrench, HelpCircle, Info, Briefcase,
  BookOpen, MessageSquare, FileText, Star, Zap, ArrowRight, Home,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const CITIES = ["Bengaluru", "Mumbai", "Delhi NCR", "Pune", "Hyderabad", "Chennai", "Kolkata", "Ahmedabad", "Jaipur", "Surat", "Kochi", "Chandigarh"];

const MORE_SECTIONS = [
  {
    title: "Our Products",
    items: [
      { icon: Shield, label: "AutoPrime Assured", desc: "200-point certified cars",    href: "/cars?certified=true" },
      { icon: Star,   label: "AutoPrime Select",  desc: "Premium & luxury cars",       href: "/cars?bodyType=SUV" },
      { icon: Zap,    label: "AutoPrime Finance",  desc: "Easy car loans & EMIs",       href: "/financing" },
      { icon: Wrench, label: "Car Services",       desc: "Service, insurance & more",   href: "/services" },
    ],
  },
  {
    title: "Company",
    items: [
      { icon: Info,      label: "About Us",      desc: "Our story and mission",       href: "/about" },
      { icon: Briefcase, label: "Careers",        desc: "Join the AutoPrime team",     href: "/about" },
      { icon: BookOpen,  label: "Blog",           desc: "Car buying tips & guides",    href: "/blog" },
      { icon: FileText,  label: "Press & Media",  desc: "News and press releases",     href: "/blog" },
    ],
  },
  {
    title: "Support",
    items: [
      { icon: HelpCircle,    label: "How It Works",  desc: "Buying & selling explained",  href: "/how-it-works" },
      { icon: MessageSquare, label: "Contact Us",     desc: "Reach our support team",      href: "/contact" },
      { icon: FileText,      label: "FAQ",            desc: "Common questions answered",   href: "/faq" },
      { icon: Shield,        label: "Trust & Safety", desc: "How we protect you",          href: "/how-it-works" },
    ],
  },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [city, setCity] = useState("Bengaluru");
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [showMoreSidebar, setShowMoreSidebar] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useLocation();
  const cityRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (cityRef.current && !cityRef.current.contains(e.target as Node)) {
        setShowCityDropdown(false);
      }
      if (sidebarRef.current && !sidebarRef.current.contains(e.target as Node)) {
        setShowMoreSidebar(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/cars?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setIsOpen(false);
    }
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/cars", label: "Buy Cars" },
    { href: "/sell", label: "Sell Car" },
    { href: "/financing", label: "Finance" },
    { href: "/services", label: "Services" },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        {/* Top info bar */}
        <div className="hidden lg:block bg-slate-900 text-slate-300 text-xs">
          <div className="container mx-auto px-4 flex items-center justify-between py-1.5">
            <div className="flex items-center gap-5">
              <a href="tel:18002026465" className="flex items-center gap-1.5 hover:text-white transition-colors">
                <Phone className="w-3 h-3" /> 1800-202-6465
              </a>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400">Mon – Sat &nbsp;9 AM – 7 PM</span>
            </div>
            <div className="flex items-center gap-5">
              <Link href="/how-it-works" className="hover:text-white transition-colors">How It Works</Link>
              <Link href="/locations" className="hover:text-white transition-colors">Find a Hub</Link>
              <Link href="/services" className="hover:text-white transition-colors">Services</Link>
            </div>
          </div>
        </div>

        {/* Main nav */}
        <div className="container mx-auto px-4 flex h-16 items-center gap-3">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl flex-shrink-0">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Car className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-primary hidden sm:inline">Auto</span><span className="hidden sm:inline">Prime</span>
          </Link>

          {/* City selector */}
          <div className="hidden md:block relative flex-shrink-0" ref={cityRef}>
            <button
              onClick={() => setShowCityDropdown(v => !v)}
              className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors border rounded-lg px-3 py-1.5 bg-muted/30 hover:bg-muted/60 whitespace-nowrap"
              data-testid="button-city-selector"
            >
              <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
              <span className="max-w-[70px] truncate">{city}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showCityDropdown ? "rotate-180" : ""}`} />
            </button>
            {showCityDropdown && (
              <div className="absolute top-full left-0 mt-1 bg-card border rounded-xl shadow-xl p-2 w-52 z-50">
                <p className="text-xs text-muted-foreground px-2 py-1 mb-1">Select your city</p>
                <div className="grid grid-cols-2 gap-0.5 max-h-64 overflow-y-auto">
                  {CITIES.map(c => (
                    <button
                      key={c}
                      onClick={() => { setCity(c); setShowCityDropdown(false); setLocation(`/cars?city=${encodeURIComponent(c)}`); }}
                      className={`text-left px-3 py-1.5 rounded-lg text-sm hover:bg-muted transition-colors truncate ${c === city ? "text-primary font-medium bg-primary/5" : ""}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xs relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search brand, model, city..."
              className="w-full pl-9 pr-3 py-2 text-sm border rounded-lg bg-muted/30 hover:bg-muted/50 focus:bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors"
              data-testid="input-nav-search"
            />
          </form>

          {/* Nav links */}
          <nav className="hidden lg:flex items-center gap-5 flex-shrink-0">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-primary whitespace-nowrap ${location === link.href ? "text-primary" : "text-muted-foreground"}`}
              >
                {link.label}
              </Link>
            ))}
            {/* More button */}
            <button
              onClick={() => setShowMoreSidebar(true)}
              className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary transition-colors whitespace-nowrap"
            >
              More <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </nav>

          {/* Right actions */}
          <div className="hidden md:flex items-center gap-2 flex-shrink-0 ml-auto lg:ml-0">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon" data-testid="button-favorites">
                <Heart className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="sm" data-testid="button-login">
                <User className="w-4 h-4 mr-1.5" />
                Sign In
              </Button>
            </Link>
            <Link href="/sell">
              <Button size="sm" data-testid="button-sell-cta">Sell Car</Button>
            </Link>
          </div>

          <button className="md:hidden ml-auto" onClick={() => setIsOpen(!isOpen)} data-testid="button-mobile-menu">
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className="md:hidden border-t bg-background">
            <div className="container mx-auto px-4 py-4 flex flex-col gap-3">
              {/* Mobile city selector */}
              <div className="flex items-center gap-2 pb-3 border-b">
                <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                <select value={city} onChange={e => setCity(e.target.value)} className="text-sm bg-transparent flex-1 outline-none">
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              {/* Mobile search */}
              <form onSubmit={handleSearch} className="relative pb-3 border-b">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search brand, model, city..."
                  className="w-full pl-9 pr-3 py-2 text-sm border rounded-lg bg-muted/30"
                />
              </form>
              {navLinks.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium py-2 border-b last:border-0 ${location === link.href ? "text-primary" : ""}`}
                  onClick={() => setIsOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <button
                onClick={() => { setIsOpen(false); setShowMoreSidebar(true); }}
                className="text-sm font-medium py-2 border-b text-left flex items-center justify-between"
              >
                More <ArrowRight className="w-4 h-4 text-muted-foreground" />
              </button>
              <Link href="/locations" className="text-sm text-muted-foreground py-2 border-b" onClick={() => setIsOpen(false)}>Find a Hub</Link>
              <div className="flex items-center gap-2 py-2 border-b">
                <Phone className="w-4 h-4 text-primary" />
                <a href="tel:18002026465" className="text-sm">1800-202-6465</a>
              </div>
              <div className="flex gap-2 pt-2">
                <Link href="/login" className="flex-1"><Button variant="outline" className="w-full" size="sm">Sign In</Button></Link>
                <Link href="/sell" className="flex-1"><Button className="w-full" size="sm">Sell Car</Button></Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* More sidebar overlay */}
      {showMoreSidebar && (
        <div className="fixed inset-0 z-[60] flex justify-end">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowMoreSidebar(false)}
          />
          {/* Sidebar panel */}
          <div
            ref={sidebarRef}
            className="relative w-full max-w-sm bg-background h-full overflow-y-auto shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b">
              <div className="flex items-center gap-2 font-bold text-lg">
                <div className="w-7 h-7 bg-primary rounded-md flex items-center justify-center">
                  <Car className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="text-primary">Auto</span><span>Prime</span>
              </div>
              <button onClick={() => setShowMoreSidebar(false)} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sections */}
            <div className="flex-1 px-5 py-5 space-y-7">
              {MORE_SECTIONS.map(section => (
                <div key={section.title}>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">{section.title}</p>
                  <div className="space-y-1">
                    {section.items.map(item => (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setShowMoreSidebar(false)}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted transition-colors group"
                      >
                        <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                          <item.icon className="w-4.5 h-4.5 text-primary w-[18px] h-[18px]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{item.label}</p>
                          <p className="text-xs text-muted-foreground truncate">{item.desc}</p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer strip */}
            <div className="px-5 py-4 border-t bg-muted/30 space-y-2">
              <Link
                href="/locations"
                onClick={() => setShowMoreSidebar(false)}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <MapPin className="w-4 h-4 text-primary" /> Find a Hub Near You
              </Link>
              <a href="tel:18002026465" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <Phone className="w-4 h-4 text-primary" /> 1800-202-6465 &nbsp;·&nbsp; Mon–Sat 9 AM–7 PM
              </a>
              <Link
                href="/"
                onClick={() => setShowMoreSidebar(false)}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Home className="w-4 h-4 text-primary" /> Back to Homepage
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
