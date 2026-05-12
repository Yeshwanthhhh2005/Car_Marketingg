import { useState, useEffect } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import { Toaster } from "@/components/ui/toaster";
import AdminDashboard from "@/pages/AdminDashboard";
import InspectorPortal from "@/pages/InspectorPortal";
import AdminLogin from "@/pages/AdminLogin";

const queryClient = new QueryClient();

setAuthTokenGetter(() => localStorage.getItem("admin_token"));

function Router() {
  return (
    <Switch>
      <Route path="/" component={AdminDashboard} />
      <Route path="/inspect" component={InspectorPortal} />
      <Route>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">404 — Page not found</h1>
            <a href="/" className="text-primary underline">Go to Admin Dashboard</a>
          </div>
        </div>
      </Route>
    </Switch>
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
          <Router />
        )}
      </WouterRouter>
      <Toaster />
    </QueryClientProvider>
  );
}
