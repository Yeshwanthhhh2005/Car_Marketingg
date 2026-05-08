import { Link } from "wouter";
import { Car, Phone, Mail, MapPin, Facebook, Twitter, Instagram, Youtube } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Car className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl text-white">AutoPrime</span>
            </div>
            <p className="text-sm text-slate-400 mb-6">India's most trusted AI-powered used car marketplace. Buy and sell with total confidence.</p>
            <div className="flex gap-3">
              <a href="#" className="w-9 h-9 bg-slate-800 rounded-full flex items-center justify-center hover:bg-primary transition-colors"><Facebook className="w-4 h-4" /></a>
              <a href="#" className="w-9 h-9 bg-slate-800 rounded-full flex items-center justify-center hover:bg-primary transition-colors"><Twitter className="w-4 h-4" /></a>
              <a href="#" className="w-9 h-9 bg-slate-800 rounded-full flex items-center justify-center hover:bg-primary transition-colors"><Instagram className="w-4 h-4" /></a>
              <a href="#" className="w-9 h-9 bg-slate-800 rounded-full flex items-center justify-center hover:bg-primary transition-colors"><Youtube className="w-4 h-4" /></a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-5">Quick Links</h4>
            <ul className="space-y-3 text-sm">
              {[["Buy a Car", "/cars"], ["Sell Your Car", "/sell"], ["Car Financing", "/financing"], ["Car Inspection", "/inspect"], ["Admin Panel", "/admin"]].map(([label, href]) => (
                <li key={href}><Link href={href} className="text-slate-400 hover:text-white transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-5">Popular Brands</h4>
            <ul className="space-y-3 text-sm">
              {["Maruti Suzuki", "Hyundai", "Tata Motors", "Honda", "Toyota", "BMW", "Mercedes-Benz"].map(brand => (
                <li key={brand}><Link href={`/cars?brand=${brand}`} className="text-slate-400 hover:text-white transition-colors">{brand}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-5">Contact Us</h4>
            <ul className="space-y-4 text-sm text-slate-400">
              <li className="flex items-start gap-3"><Phone className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" /><span>1800-202-6465<br />Mon–Sat, 9 AM–7 PM</span></li>
              <li className="flex items-start gap-3"><Mail className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" /><span>support@autoprime.in</span></li>
              <li className="flex items-start gap-3"><MapPin className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" /><span>Mumbai, Delhi, Bangalore, Pune, Hyderabad</span></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="container mx-auto px-4 py-5 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-500">© 2025 AutoPrime. All rights reserved.</p>
          <div className="flex gap-5 text-xs text-slate-500">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
