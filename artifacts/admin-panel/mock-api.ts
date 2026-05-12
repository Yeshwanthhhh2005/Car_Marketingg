import type { Plugin, ViteDevServer } from "vite";
import type { ServerResponse } from "http";

function json(res: ServerResponse, data: unknown, status = 200) {
  const body = JSON.stringify(data);
  res.writeHead(status, { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) });
  res.end(body);
}

const MOCK_CARS = [
  { id: 1, title: "2021 Hyundai Creta SX", brand: "Hyundai", model: "Creta", year: 2021, price: 1250000, kmDriven: 28000, fuelType: "Petrol", transmission: "Automatic", bodyType: "SUV", city: "Bengaluru", images: [], inspectionScore: 91, isCertified: true, emiStartsAt: 22500, ownership: 1, status: "available" },
  { id: 2, title: "2020 Maruti Swift ZXI+", brand: "Maruti Suzuki", model: "Swift", year: 2020, price: 720000, kmDriven: 42000, fuelType: "Petrol", transmission: "Manual", bodyType: "Hatchback", city: "Mumbai", images: [], inspectionScore: 85, isCertified: true, emiStartsAt: 13000, ownership: 1, status: "available" },
  { id: 3, title: "2022 Tata Nexon EV Max", brand: "Tata", model: "Nexon EV", year: 2022, price: 1680000, kmDriven: 15000, fuelType: "Electric", transmission: "Automatic", bodyType: "SUV", city: "Delhi", images: [], inspectionScore: 96, isCertified: true, emiStartsAt: 30200, ownership: 1, status: "available" },
  { id: 4, title: "2019 Honda City ZX", brand: "Honda", model: "City", year: 2019, price: 890000, kmDriven: 55000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Sedan", city: "Pune", images: [], inspectionScore: 78, isCertified: false, emiStartsAt: 16000, ownership: 2, status: "pending" },
  { id: 5, title: "2021 Toyota Fortuner Legender", brand: "Toyota", model: "Fortuner", year: 2021, price: 3200000, kmDriven: 20000, fuelType: "Diesel", transmission: "Automatic", bodyType: "SUV", city: "Hyderabad", images: [], inspectionScore: 93, isCertified: true, emiStartsAt: 57500, ownership: 1, status: "sold" },
  { id: 6, title: "2020 BMW 3 Series 330i", brand: "BMW", model: "3 Series", year: 2020, price: 3800000, kmDriven: 32000, fuelType: "Petrol", transmission: "Automatic", bodyType: "Sedan", city: "Chennai", images: [], inspectionScore: 88, isCertified: true, emiStartsAt: 68000, ownership: 1, status: "available" },
];

const MOCK_USERS = [
  { id: 1, name: "Rahul Sharma", email: "rahul@example.com", phone: "9876543210", role: "buyer", isVerified: true, createdAt: "2024-03-15T10:00:00Z", avatarUrl: "https://i.pravatar.cc/100?img=1" },
  { id: 2, name: "Priya Mehta", email: "priya@example.com", phone: "9876543211", role: "seller", isVerified: true, createdAt: "2024-04-01T10:00:00Z", avatarUrl: "https://i.pravatar.cc/100?img=2" },
  { id: 3, name: "Arjun Nair", email: "arjun@example.com", phone: "9876543212", role: "buyer", isVerified: false, createdAt: "2024-06-20T10:00:00Z", avatarUrl: "https://i.pravatar.cc/100?img=3" },
  { id: 4, name: "Sneha Patel", email: "sneha@example.com", phone: "9876543213", role: "seller", isVerified: true, createdAt: "2024-05-10T10:00:00Z", avatarUrl: "https://i.pravatar.cc/100?img=4" },
  { id: 5, name: "Vikram Singh", email: "vikram@example.com", phone: "9876543214", role: "inspector", isVerified: true, createdAt: "2024-02-28T10:00:00Z", avatarUrl: "https://i.pravatar.cc/100?img=5" },
];

const MOCK_INSPECTIONS = [
  { id: 1, carId: 3, scheduledDate: "2026-05-10T10:00:00Z", status: "scheduled", address: "42 MG Road, Bengaluru", inspectorId: 5 },
  { id: 2, carId: 1, scheduledDate: "2026-05-10T14:00:00Z", status: "in_progress", address: "8 Indiranagar, Bengaluru", inspectorId: 5 },
  { id: 3, carId: 5, scheduledDate: "2026-05-08T09:00:00Z", status: "completed", address: "22 Jubilee Hills, Hyderabad", inspectorId: 5, report: { overallScore: 93, totalPoints: 200, inspectedAt: "2026-05-08T11:30:00Z", inspectorName: "Vikram Singh", sections: [] } },
  { id: 4, carId: 2, scheduledDate: "2026-05-07T11:00:00Z", status: "completed", address: "15 Bandra, Mumbai", inspectorId: 5, report: { overallScore: 85, totalPoints: 200, inspectedAt: "2026-05-07T13:00:00Z", inspectorName: "Vikram Singh", sections: [] } },
];

export function mockAdminApiPlugin(): Plugin {
  return {
    name: "mock-admin-api",
    configureServer(server: ViteDevServer) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url ?? "/", "http://localhost");
        const path = url.pathname;

        if (!path.startsWith("/api/")) return next();

        if (path === "/api/admin/stats") return json(res, {
          totalUsers: MOCK_USERS.length,
          totalCars: MOCK_CARS.length,
          totalRevenue: 48200000,
          pendingApprovals: MOCK_CARS.filter(c => c.status === "pending").length,
          activeCarsCount: MOCK_CARS.filter(c => c.status === "available").length,
          pendingCarsCount: MOCK_CARS.filter(c => c.status === "pending").length,
          carsListedToday: 4,
          soldThisMonth: 12,
          revenueThisMonth: 5400000,
        });

        if (path === "/api/admin/cars") return json(res, {
          cars: MOCK_CARS,
          total: MOCK_CARS.length,
          page: 1,
          totalPages: 1,
        });

        if (path === "/api/admin/users") return json(res, {
          users: MOCK_USERS,
          total: MOCK_USERS.length,
          page: 1,
          totalPages: 1,
        });

        if (path === "/api/inspections") return json(res, MOCK_INSPECTIONS);

        if (path.match(/^\/api\/inspections\/\d+\/report/)) {
          return json(res, { message: "Report submitted (mock)" });
        }

        if (path === "/api/auth/me") return json(res, null, 401);

        next();
      });
    },
  };
}
