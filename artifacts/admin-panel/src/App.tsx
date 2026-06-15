import { useState, useEffect } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import { Toaster } from "@/components/ui/toaster";
import { AdminLayout } from "@/layouts/AdminLayout";
import AdminLogin from "@/pages/AdminLogin";
import InspectorPortal from "@/pages/InspectorPortal";

import Overview from "@/pages/admin/Overview";
import CarsPage from "@/pages/admin/Cars";
import UsersPage from "@/pages/admin/Users";
import UserDetail from "@/pages/admin/UserDetail";
import SellRequestsPage from "@/pages/admin/SellRequests";
import InspectionsPage from "@/pages/admin/Inspections";
import TestDrivesPage from "@/pages/admin/TestDrives";
import PaymentsPage from "@/pages/admin/Payments";
import KycPage from "@/pages/admin/Kyc";
import FinancingPage from "@/pages/admin/Financing";
import VehicleLookupsPage from "@/pages/admin/VehicleLookups";
import AuditLogPage from "@/pages/admin/AuditLog";
import ProvidersPage from "@/pages/admin/Providers";
import SettingsPage from "@/pages/admin/Settings";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, refetchOnWindowFocus: false },
  },
});

setAuthTokenGetter(() => localStorage.getItem("admin_token"));

function AdminRoutes() {
  return (
    <AdminLayout>
      <Switch>
        <Route path="/" component={Overview} />
        <Route path="/cars" component={CarsPage} />
        <Route path="/users" component={UsersPage} />
        <Route path="/users/:id" component={UserDetail} />
        <Route path="/sell-requests" component={SellRequestsPage} />
        <Route path="/inspections" component={InspectionsPage} />
        <Route path="/test-drives" component={TestDrivesPage} />
        <Route path="/payments" component={PaymentsPage} />
        <Route path="/kyc" component={KycPage} />
        <Route path="/financing" component={FinancingPage} />
        <Route path="/vehicle-lookups" component={VehicleLookupsPage} />
        <Route path="/audit" component={AuditLogPage} />
        <Route path="/providers" component={ProvidersPage} />
        <Route path="/settings" component={SettingsPage} />
        <Route>
          <div className="text-center py-20">
            <h1 className="text-2xl font-bold mb-2">404</h1>
            <p className="text-muted-foreground">Page not found in the admin panel.</p>
          </div>
        </Route>
      </Switch>
    </AdminLayout>
  );
}

export default function App() {
  const [authed, setAuthed] = useState<boolean>(() => !!localStorage.getItem("admin_token"));
  const [userRole, setUserRole] = useState<string>(() => {
    try {
      return JSON.parse(localStorage.getItem("admin_user") ?? "{}").role ?? "";
    } catch {
      return "";
    }
  });

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (token) setAuthed(true);
  }, []);

  const handleLogin = (token: string, user: { name: string; role: string }) => {
    localStorage.setItem("admin_token", token);
    localStorage.setItem("admin_user", JSON.stringify(user));
    setUserRole(user.role);
    setAuthed(true);
  };

  if (!authed) {
    return (
      <QueryClientProvider client={queryClient}>
        <AdminLogin onLogin={handleLogin} />
        <Toaster />
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter>
        {userRole === "inspector" ? (
          <Switch>
            <Route path="/" component={InspectorPortal} />
            <Route path="/inspect" component={InspectorPortal} />
          </Switch>
        ) : (
          <AdminRoutes />
        )}
      </WouterRouter>
      <Toaster />
    </QueryClientProvider>
  );
}
