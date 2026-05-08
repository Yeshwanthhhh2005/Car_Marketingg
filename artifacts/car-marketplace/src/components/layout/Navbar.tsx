import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, Car, Heart, User, Sun, Moon, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [location] = useLocation();

  const toggleDark = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle("dark");
  };

  const navLinks = [
    { href: "/cars", label: "Buy Cars" },
    { href: "/sell", label: "Sell Car" },
    { href: "/financing", label: "Financing" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Car className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-primary">Auto</span><span>Prime</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-primary ${location === link.href ? "text-primary" : "text-muted-foreground"}`}
            >
              {link.label}
            </Link>
          ))}
          <div className="relative group">
            <button className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary">
              More <ChevronDown className="w-3 h-3" />
            </button>
            <div className="absolute top-full left-0 mt-2 w-48 bg-card border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
              <Link href="/inspect" className="block px-4 py-2 text-sm hover:bg-muted">Inspector Portal</Link>
              <Link href="/admin" className="block px-4 py-2 text-sm hover:bg-muted">Admin Panel</Link>
            </div>
          </div>
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleDark} data-testid="button-toggle-theme">
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" data-testid="button-favorites">
              <Heart className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="sm" data-testid="button-login">
              <User className="w-4 h-4 mr-2" />
              Sign In
            </Button>
          </Link>
          <Link href="/sell">
            <Button size="sm" data-testid="button-sell-cta">Sell Your Car</Button>
          </Link>
        </div>

        <button className="md:hidden" onClick={() => setIsOpen(!isOpen)} data-testid="button-mobile-menu">
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {isOpen && (
        <div className="md:hidden border-t bg-background">
          <div className="container mx-auto px-4 py-4 flex flex-col gap-3">
            {navLinks.map(link => (
              <Link key={link.href} href={link.href} className="text-sm font-medium py-2 border-b last:border-0" onClick={() => setIsOpen(false)}>
                {link.label}
              </Link>
            ))}
            <div className="flex gap-2 pt-2">
              <Link href="/login" className="flex-1"><Button variant="outline" className="w-full" size="sm">Sign In</Button></Link>
              <Link href="/sell" className="flex-1"><Button className="w-full" size="sm">Sell Car</Button></Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
