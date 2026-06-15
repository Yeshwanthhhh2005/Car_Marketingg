import type { Plugin, ViteDevServer } from "vite";
import type { IncomingMessage, ServerResponse } from "http";

const CAR_IMAGES = [
  "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&q=80",
  "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80",
  "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=80",
  "https://images.unsplash.com/photo-1542362567-b07e54358753?w=800&q=80",
  "https://images.unsplash.com/photo-1546614042-7df3c24c9e5d?w=800&q=80",
  "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=800&q=80",
  "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80",
  "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&q=80",
];

const MOCK_CARS = [
  { id: 1, title: "2021 Hyundai Creta SX", brand: "Hyundai", model: "Creta", year: 2021, price: 1250000, kmDriven: 28000, fuelType: "Petrol", transmission: "Automatic", bodyType: "SUV", city: "Bengaluru", images: [CAR_IMAGES[0]], inspectionScore: 91, isCertified: true, certificationTier: "assured_plus", emiStartsAt: 22500, ownership: 1, status: "available", hasWarranty: true, warrantyMonths: 12, addedDaysAgo: 1 },
  { id: 2, title: "2020 Maruti Swift ZXI+", brand: "Maruti Suzuki", model: "Swift", year: 2020, price: 720000, kmDriven: 42000, fuelType: "Petrol", transmission: "Manual", bodyType: "Hatchback", city: "Mumbai", images: [CAR_IMAGES[1]], inspectionScore: 85, isCertified: true, certificationTier: "assured", emiStartsAt: 13000, ownership: 1, status: "available", hasWarranty: true, warrantyMonths: 6, addedDaysAgo: 2 },
  { id: 3, title: "2022 Tata Nexon EV Max", brand: "Tata", model: "Nexon EV", year: 2022, price: 1680000, kmDriven: 15000, fuelType: "Electric", transmission: "Automatic", bodyType: "SUV", city: "Delhi", images: [CAR_IMAGES[2]], inspectionScore: 96, isCertified: true, certificationTier: "assured_plus", emiStartsAt: 30200, ownership: 1, status: "available", hasWarranty: true, warrantyMonths: 12, addedDaysAgo: 0 },
  { id: 4, title: "2019 Honda City ZX", brand: "Honda", model: "City", year: 2019, price: 890000, kmDriven: 55000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Sedan", city: "Pune", images: [CAR_IMAGES[3]], inspectionScore: 78, isCertified: false, certificationTier: null, emiStartsAt: 16000, ownership: 2, status: "available", hasWarranty: false, addedDaysAgo: 5 },
  { id: 5, title: "2021 Toyota Fortuner Legender", brand: "Toyota", model: "Fortuner", year: 2021, price: 3200000, kmDriven: 20000, fuelType: "Diesel", transmission: "Automatic", bodyType: "SUV", city: "Hyderabad", images: [CAR_IMAGES[4]], inspectionScore: 93, isCertified: true, certificationTier: "assured_plus", emiStartsAt: 57500, ownership: 1, status: "available", hasWarranty: true, warrantyMonths: 12, addedDaysAgo: 3 },
  { id: 6, title: "2020 BMW 3 Series 330i", brand: "BMW", model: "3 Series", year: 2020, price: 3800000, kmDriven: 32000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Sedan", city: "Chennai", images: [CAR_IMAGES[5]], inspectionScore: 88, isCertified: true, certificationTier: "assured", emiStartsAt: 68000, ownership: 1, status: "available", hasWarranty: true, warrantyMonths: 6, addedDaysAgo: 4 },
  { id: 7, title: "2022 Kia Seltos GTX+", brand: "Kia", model: "Seltos", year: 2022, price: 1480000, kmDriven: 12000, fuelType: "Petrol", transmission: "Automatic", bodyType: "SUV", city: "Kolkata", images: [CAR_IMAGES[6]], inspectionScore: 94, isCertified: true, certificationTier: "assured_plus", emiStartsAt: 26600, ownership: 1, status: "available", hasWarranty: true, warrantyMonths: 12, addedDaysAgo: 0 },
  { id: 8, title: "2019 Volkswagen Polo Highline", brand: "Volkswagen", model: "Polo", year: 2019, price: 680000, kmDriven: 48000, fuelType: "Petrol", transmission: "Manual", bodyType: "Hatchback", city: "Ahmedabad", images: [CAR_IMAGES[7]], inspectionScore: 80, isCertified: true, certificationTier: "select", emiStartsAt: 12200, ownership: 1, status: "available", hasWarranty: false, addedDaysAgo: 6 },
  { id: 9, title: "2023 Mahindra Scorpio-N Z8L", brand: "Mahindra", model: "Scorpio-N", year: 2023, price: 2100000, kmDriven: 8000, fuelType: "Diesel", transmission: "Automatic", bodyType: "SUV", city: "Jaipur", images: [CAR_IMAGES[0]], inspectionScore: 97, isCertified: true, certificationTier: "assured_plus", emiStartsAt: 37800, ownership: 1, status: "available", hasWarranty: true, warrantyMonths: 12, addedDaysAgo: 1 },
  { id: 10, title: "2020 Audi A4 Premium Plus", brand: "Audi", model: "A4", year: 2020, price: 3500000, kmDriven: 28000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Sedan", city: "Mumbai", images: [CAR_IMAGES[1]], inspectionScore: 90, isCertified: true, certificationTier: "assured_plus", emiStartsAt: 63000, ownership: 1, status: "available", hasWarranty: true, warrantyMonths: 12, addedDaysAgo: 2 },
  { id: 11, title: "2021 Hyundai Venue S+", brand: "Hyundai", model: "Venue", year: 2021, price: 950000, kmDriven: 22000, fuelType: "Petrol", transmission: "Manual", bodyType: "SUV", city: "Bengaluru", images: [CAR_IMAGES[2]], inspectionScore: 87, isCertified: true, certificationTier: "assured", emiStartsAt: 17100, ownership: 1, status: "available", hasWarranty: true, warrantyMonths: 6, addedDaysAgo: 0 },
  { id: 12, title: "2022 Tata Altroz XZ+", brand: "Tata", model: "Altroz", year: 2022, price: 830000, kmDriven: 18000, fuelType: "Petrol", transmission: "Manual", bodyType: "Hatchback", city: "Pune", images: [CAR_IMAGES[3]], inspectionScore: 92, isCertified: true, certificationTier: "assured_plus", emiStartsAt: 14900, ownership: 1, status: "available", hasWarranty: true, warrantyMonths: 12, addedDaysAgo: 3 },
];

const MOCK_TESTIMONIALS = [
  { id: 1, customerName: "Rahul Sharma", city: "Delhi", rating: 5, review: "Bought a Hyundai Creta and the whole process was seamless. The inspection report was detailed and I felt completely confident. Highly recommend AutoPrime!", carPurchased: "Hyundai Creta 2021", avatarUrl: "https://i.pravatar.cc/100?img=1" },
  { id: 2, customerName: "Priya Mehta", city: "Mumbai", rating: 5, review: "Sold my Honda City in just 5 days. The AI valuation was spot on and the team was very professional. Got a better price than I expected!", carPurchased: "Honda City 2019", avatarUrl: "https://i.pravatar.cc/100?img=2" },
  { id: 3, customerName: "Arjun Nair", city: "Bengaluru", rating: 4, review: "The 200-point inspection gave me complete peace of mind. The car was exactly as described. Doorstep delivery was a great touch.", carPurchased: "Toyota Fortuner 2021", avatarUrl: "https://i.pravatar.cc/100?img=3" },
  { id: 4, customerName: "Sneha Patel", city: "Ahmedabad", rating: 5, review: "Amazing experience from start to finish. The EMI calculator helped me plan my budget perfectly. The certified badge truly means quality.", carPurchased: "Kia Seltos 2022", avatarUrl: "https://i.pravatar.cc/100?img=4" },
  { id: 5, customerName: "Vikram Singh", city: "Jaipur", rating: 5, review: "I was skeptical about buying a used luxury car but AutoPrime's certification process eliminated all doubts. My BMW is perfect!", carPurchased: "BMW 3 Series 2020", avatarUrl: "https://i.pravatar.cc/100?img=5" },
  { id: 6, customerName: "Ananya Krishnan", city: "Chennai", rating: 4, review: "Test drive at home was incredibly convenient. The inspector was knowledgeable and the overall experience was transparent and trustworthy.", carPurchased: "Tata Nexon EV 2022", avatarUrl: "https://i.pravatar.cc/100?img=6" },
];

function json(res: ServerResponse, data: unknown, status = 200) {
  const body = JSON.stringify(data);
  res.writeHead(status, { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) });
  res.end(body);
}

function parseBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (chunk) => { body += chunk; });
    req.on("end", () => {
      try { resolve(JSON.parse(body)); } catch { resolve({}); }
    });
  });
}

export function mockApiPlugin(): Plugin {
  return {
    name: "mock-api",
    configureServer(server: ViteDevServer) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url ?? "/", "http://localhost");
        const path = url.pathname;

        if (!path.startsWith("/api/")) return next();

        const params = url.searchParams;

        // Health
        if (path === "/api/healthz") return json(res, { status: "ok" });

        // Featured cars
        if (path === "/api/cars/featured") return json(res, MOCK_CARS.filter(c => c.isCertified).slice(0, 4));

        // Trending cars
        if (path === "/api/cars/trending") return json(res, [...MOCK_CARS].sort((a, b) => b.inspectionScore - a.inspectionScore).slice(0, 4));

        // Newly added cars
        if (path === "/api/cars/new") return json(res, [...MOCK_CARS].filter(c => c.addedDaysAgo <= 3).sort((a, b) => a.addedDaysAgo - b.addedDaysAgo).slice(0, 8));

        // Brands
        if (path === "/api/cars/brands") {
          const brands = Object.entries(
            MOCK_CARS.reduce<Record<string, number>>((acc, c) => { acc[c.brand] = (acc[c.brand] ?? 0) + 1; return acc; }, {})
          ).map(([brand, count]) => ({ brand, count }));
          return json(res, brands);
        }

        // Stats
        if (path === "/api/cars/stats") return json(res, { totalCars: 12847, totalBrands: 28, totalCities: 42, totalCustomers: 18521, carsInspectedToday: 34, avgInspectionScore: 87, carsWithWarranty: 4320 });

        // Car list
        if (path === "/api/cars" && req.method === "GET") {
          let cars = [...MOCK_CARS];
          const brand = params.get("brand");
          const bodyType = params.get("bodyType");
          const fuelType = params.get("fuelType");
          const minPrice = params.get("minPrice");
          const maxPrice = params.get("maxPrice");
          const isCertified = params.get("isCertified");
          const search = params.get("search");
          if (brand) cars = cars.filter(c => c.brand.toLowerCase() === brand.toLowerCase());
          if (bodyType) cars = cars.filter(c => c.bodyType?.toLowerCase() === bodyType.toLowerCase());
          if (fuelType) cars = cars.filter(c => c.fuelType.toLowerCase() === fuelType.toLowerCase());
          if (minPrice) cars = cars.filter(c => c.price >= Number(minPrice));
          if (maxPrice) cars = cars.filter(c => c.price <= Number(maxPrice));
          if (isCertified === "true") cars = cars.filter(c => c.isCertified);
          if (search) cars = cars.filter(c => c.title.toLowerCase().includes(search.toLowerCase()));
          const page = Number(params.get("page") ?? 1);
          const limit = Number(params.get("limit") ?? 12);
          const start = (page - 1) * limit;
          return json(res, { cars: cars.slice(start, start + limit), total: cars.length, page, totalPages: Math.ceil(cars.length / limit) });
        }

        // Single car detail
        const carMatch = path.match(/^\/api\/cars\/(\d+)$/);
        if (carMatch) {
          const car = MOCK_CARS.find(c => c.id === Number(carMatch[1]));
          if (!car) return json(res, { message: "Not found" }, 404);
          return json(res, { ...car, description: "Well-maintained single-owner car in excellent condition. All service records available. No accidents. Tyres recently replaced.", color: "Pearl White", engineCC: 1497, maxPower: "113 bhp @ 6300 rpm", maxTorque: "144 Nm @ 4200 rpm", mileage: "17.01 kmpl", seatingCapacity: 5, registrationYear: car.year, insuranceValid: true, features: ["Sunroof", "Rear Camera", "Apple CarPlay", "Android Auto", "Cruise Control", "Ventilated Seats"], inspectionReport: { overallScore: car.inspectionScore, totalPoints: 200, inspectedAt: "2024-11-10T10:00:00Z", inspectorName: "Rajesh Kumar", sections: [{ name: "Engine & Drivetrain", score: 47, maxScore: 50, items: [] }, { name: "Electrical Systems", score: 28, maxScore: 30, items: [] }, { name: "Exterior & Body", score: 38, maxScore: 40, items: [] }, { name: "Interior & Comfort", score: 25, maxScore: 30, items: [] }, { name: "Tyres & Brakes", score: 29, maxScore: 30, items: [] }, { name: "Documentation", score: 20, maxScore: 20, items: [] }] }, ownershipHistory: [{ ownerNumber: 1, fromYear: car.year, city: car.city }] });
        }

        // Similar cars
        const similarMatch = path.match(/^\/api\/cars\/(\d+)\/similar$/);
        if (similarMatch) {
          const car = MOCK_CARS.find(c => c.id === Number(similarMatch[1]));
          const similar = MOCK_CARS.filter(c => c.id !== Number(similarMatch[1]) && (c.brand === car?.brand || c.bodyType === car?.bodyType)).slice(0, 4);
          return json(res, similar);
        }

        // Testimonials
        if (path === "/api/testimonials") return json(res, MOCK_TESTIMONIALS);

        // Auth (stubs)
        if (path === "/api/auth/me") return json(res, null, 401);
        if (path === "/api/auth/login" || path === "/api/auth/register") {
          return parseBody(req).then(() => json(res, { message: "Mock: use real backend for auth" }, 501));
        }

        // Financing
        if (path === "/api/financing/emi-calculate") {
          return parseBody(req).then((body: any) => {
            const principal = Number(body?.loanAmount ?? 1000000);
            const rate = Number(body?.interestRate ?? 9.5) / 12 / 100;
            const n = Number(body?.tenureMonths ?? 60);
            const emi = Math.round((principal * rate * Math.pow(1 + rate, n)) / (Math.pow(1 + rate, n) - 1));
            return json(res, { emi, totalAmount: emi * n, totalInterest: emi * n - principal });
          });
        }

        // Financing offers
        if (path === "/api/financing/offers") return json(res, [
          { id: 1, bankName: "HDFC Bank", interestRate: 8.75, maxTenure: 84, maxLoanAmount: 10000000, processingFee: 3500, features: ["Zero foreclosure charges", "Quick approval in 4 hrs", "100% on-road funding"] },
          { id: 2, bankName: "ICICI Bank", interestRate: 9.0, maxTenure: 72, maxLoanAmount: 7500000, processingFee: 2999, features: ["Pre-approved offers", "Flexible EMI options", "Digital documentation"] },
          { id: 3, bankName: "SBI", interestRate: 8.5, maxTenure: 84, maxLoanAmount: 5000000, processingFee: 0, features: ["Lowest interest rate", "No processing fee", "Government bank assurance"] },
          { id: 4, bankName: "Axis Bank", interestRate: 9.25, maxTenure: 60, maxLoanAmount: 8000000, processingFee: 3000, features: ["Instant disbursal", "Minimal paperwork", "Balance transfer available"] },
          { id: 5, bankName: "Kotak Mahindra Bank", interestRate: 9.5, maxTenure: 72, maxLoanAmount: 6000000, processingFee: 2500, features: ["Online application", "Dedicated relationship manager", "Flexible repayment"] },
          { id: 6, bankName: "Federal Bank", interestRate: 9.1, maxTenure: 60, maxLoanAmount: 4000000, processingFee: 1999, features: ["Simple eligibility criteria", "Part-prepayment allowed", "Pan-India network"] },
        ]);

        // Sell valuation stub
        if (path === "/api/sell/valuate") {
          return parseBody(req).then((body: any) => {
            const base = 900000;
            const yearBonus = (body?.year ? (body.year - 2015) * 40000 : 0);
            const kmPenalty = (body?.kmDriven ? Math.floor(body.kmDriven / 10000) * 30000 : 0);
            const estimated = Math.max(base + yearBonus - kmPenalty, 200000);
            return json(res, {
              estimatedValue: estimated,
              estimatedMin: Math.round(estimated * 0.92),
              estimatedMax: Math.round(estimated * 1.08),
              marketTrend: "rising",
              confidence: "high",
              factors: ["Year of manufacture", "Kilometres driven", "Fuel type & transmission", "Current market demand", "Regional pricing data"],
            });
          });
        }

        // Dashboard stubs
        if (path === "/api/dashboard/buyer-summary") return json(res, { savedCars: 3, testDrives: 1, activeBids: 0 });
        if (path === "/api/dashboard/seller-summary") return json(res, { activeListing: 1, views: 124, inquiries: 8, offersReceived: 2 });

        // Favorites stubs
        if (path === "/api/favorites") return json(res, []);

        // Inspections list
        if (path === "/api/inspections") return json(res, [
          { id: 1, carId: 3, car: MOCK_CARS[2], scheduledDate: "2026-05-10T10:00:00Z", status: "scheduled", address: "42 MG Road, Bengaluru, Karnataka 560001", inspectorId: 101 },
          { id: 2, carId: 7, car: MOCK_CARS[6], scheduledDate: "2026-05-10T14:00:00Z", status: "scheduled", address: "15 Park Street, Kolkata, West Bengal 700016", inspectorId: 101 },
          { id: 3, carId: 1, car: MOCK_CARS[0], scheduledDate: "2026-05-09T11:00:00Z", status: "in_progress", address: "8 Indiranagar, Bengaluru, Karnataka 560038", inspectorId: 101 },
          { id: 4, carId: 5, car: MOCK_CARS[4], scheduledDate: "2026-05-08T09:00:00Z", status: "completed", address: "22 Jubilee Hills, Hyderabad, Telangana 500033", inspectorId: 101, report: { overallScore: 93, totalPoints: 200, inspectedAt: "2026-05-08T11:30:00Z", inspectorName: "Ravi Verma", sections: [] } },
          { id: 5, carId: 9, car: MOCK_CARS[8], scheduledDate: "2026-05-07T10:00:00Z", status: "completed", address: "5 Civil Lines, Jaipur, Rajasthan 302006", inspectorId: 101, report: { overallScore: 97, totalPoints: 200, inspectedAt: "2026-05-07T12:00:00Z", inspectorName: "Ravi Verma", sections: [] } },
        ]);

        // Admin stats stub
        if (path === "/api/admin/stats") return json(res, { totalUsers: 1240, totalCars: 12847, pendingInspections: 14, totalRevenue: 48200000 });

        next();
      });
    },
  };
}
