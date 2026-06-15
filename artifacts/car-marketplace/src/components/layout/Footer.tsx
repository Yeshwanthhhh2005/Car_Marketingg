import { Link } from "wouter";
import { Car, Phone, Mail, MapPin, Facebook, Twitter, Instagram, Youtube } from "lucide-react";

const CITY_LINKS = [
  "Mumbai", "Delhi", "Bengaluru", "Hyderabad", "Pune", "Chennai",
  "Kolkata", "Ahmedabad", "Jaipur", "Surat", "Kochi", "Chandigarh",
  "Nagpur", "Coimbatore", "Bhopal", "Lucknow", "Patna", "Indore",
];

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300">
      {/* City SEO matrix */}
      <div className="border-b border-slate-800">
        <div className="container mx-auto px-4 py-10">
          <h4 className="font-semibold text-white mb-5 text-sm uppercase tracking-wider">Buy Used Cars by City</h4>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-y-2 gap-x-3">
            {CITY_LINKS.map(city => (
              <Link
                key={city}
                href={`/cars?city=${encodeURIComponent(city)}`}
                className="text-xs text-slate-400 hover:text-white transition-colors truncate"
              >
                {city}
              </Link>
            ))}
          </div>
          <div className="mt-6">
            <h4 className="font-semibold text-white mb-3 text-sm uppercase tracking-wider">Buy Used Cars by Brand</h4>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {["Maruti Suzuki", "Hyundai", "Tata", "Honda", "Toyota", "Mahindra", "Kia", "BMW", "Mercedes-Benz", "Audi", "Volkswagen", "Jeep"].map(brand => (
                <Link
                  key={brand}
                  href={`/cars?brand=${encodeURIComponent(brand)}`}
                  className="text-xs text-slate-400 hover:text-white transition-colors"
                >
                  {brand}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main footer content */}
      <div className="container mx-auto px-4 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Car className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl text-white">AutoPrime</span>
            </div>
            <p className="text-sm text-slate-400 mb-6 leading-relaxed">India's most trusted AI-powered used car marketplace. Buy and sell with total confidence — every car 200-point inspected.</p>
            <div className="flex gap-3">
              <a href="#" className="w-9 h-9 bg-slate-800 rounded-full flex items-center justify-center hover:bg-primary transition-colors"><Facebook className="w-4 h-4" /></a>
              <a href="#" className="w-9 h-9 bg-slate-800 rounded-full flex items-center justify-center hover:bg-primary transition-colors"><Twitter className="w-4 h-4" /></a>
              <a href="#" className="w-9 h-9 bg-slate-800 rounded-full flex items-center justify-center hover:bg-primary transition-colors"><Instagram className="w-4 h-4" /></a>
              <a href="#" className="w-9 h-9 bg-slate-800 rounded-full flex items-center justify-center hover:bg-primary transition-colors"><Youtube className="w-4 h-4" /></a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-5">Buy a Car</h4>
            <ul className="space-y-3 text-sm">
              {[
                ["Used Cars", "/cars"],
                ["By Budget", "/cars?minPrice=0&maxPrice=500000"],
                ["By Brand", "/cars"],
                ["Certified Cars", "/cars?isCertified=true"],
                ["Warranty Plans", "/warranty"],
                ["How It Works", "/how-it-works"],
                ["Car Hub Locations", "/locations"],
              ].map(([label, href]) => (
                <li key={href}><Link href={href} className="text-slate-400 hover:text-white transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-5">Sell &amp; Finance</h4>
            <ul className="space-y-3 text-sm">
              {[
                ["Sell Your Car", "/sell"],
                ["Get Instant Valuation", "/sell"],
                ["Car Financing", "/financing"],
                ["EMI Calculator", "/financing"],
                ["Sell Dashboard", "/dashboard/seller"],
                ["My Account", "/dashboard"],
              ].map(([label, href]) => (
                <li key={label}><Link href={href} className="text-slate-400 hover:text-white transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-5">Contact Us</h4>
            <ul className="space-y-4 text-sm text-slate-400 mb-6">
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
                <span>1800-202-6465<br /><span className="text-xs">Mon – Sat, 9 AM – 7 PM</span></span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
                <span>support@autoprime.in</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
                <span>18 cities across India</span>
              </li>
            </ul>
            <div>
              <p className="text-xs text-slate-500 mb-2">Download the App</p>
              <div className="flex gap-2">
                <a href="#" className="text-xs bg-slate-800 hover:bg-slate-700 transition-colors rounded-lg px-3 py-2 text-slate-300">App Store</a>
                <a href="#" className="text-xs bg-slate-800 hover:bg-slate-700 transition-colors rounded-lg px-3 py-2 text-slate-300">Play Store</a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="container mx-auto px-4 py-5 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-500">© 2025 AutoPrime Technologies Pvt. Ltd. All rights reserved. CIN: U74900MH2022PTC123456</p>
          <div className="flex gap-5 text-xs text-slate-500">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Cookie Policy</a>
            <a href="#" className="hover:text-white transition-colors">Sitemap</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
