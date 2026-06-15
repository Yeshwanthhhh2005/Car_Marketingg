import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

import Home from "@/pages/Home";
import Cars from "@/pages/Cars";
import CarDetail from "@/pages/CarDetail";
import Sell from "@/pages/Sell";
import Login from "@/pages/Login";
import BuyerDashboard from "@/pages/BuyerDashboard";
import SellerDashboard from "@/pages/SellerDashboard";
import Financing from "@/pages/Financing";
import HowItWorks from "@/pages/HowItWorks";
import Locations from "@/pages/Locations";
import Services from "@/pages/Services";
import Compare from "@/pages/Compare";
import Valuation from "@/pages/Valuation";
import RcCheck from "@/pages/RcCheck";
import Echallan from "@/pages/Echallan";
import Contact from "@/pages/Contact";
import About from "@/pages/About";
import Blog from "@/pages/Blog";
import Faq from "@/pages/Faq";
import Warranty from "@/pages/Warranty";
import { useEffect } from "react";

const queryClient = new QueryClient();

function isAuthenticated(): boolean {
  // Two ways to know we're logged in:
  //   (a) cookie auth: server set the readable `ap_csrf` cookie, or
  //   (b) legacy bearer flow: token is in localStorage.
  if (typeof document !== "undefined" && /(?:^|; )ap_csrf=/.test(document.cookie)) return true;
  return Boolean(localStorage.getItem("auth_token"));
}

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const [, setLocation] = useLocation();
  useEffect(() => {
    if (!isAuthenticated()) setLocation("/login");
  }, [setLocation]);
  if (!isAuthenticated()) return null;
  return <Component />;
}

function Router() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/cars" component={Cars} />
          <Route path="/cars/:id" component={CarDetail} />
          <Route path="/sell">{() => <ProtectedRoute component={Sell} />}</Route>
          <Route path="/login" component={Login} />
          <Route path="/dashboard">{() => <ProtectedRoute component={BuyerDashboard} />}</Route>
          <Route path="/dashboard/seller">{() => <ProtectedRoute component={SellerDashboard} />}</Route>
          <Route path="/financing" component={Financing} />
          <Route path="/how-it-works" component={HowItWorks} />
          <Route path="/locations" component={Locations} />
          <Route path="/services" component={Services} />
          <Route path="/compare" component={Compare} />
          <Route path="/valuation" component={Valuation} />
          <Route path="/rc-check" component={RcCheck} />
          <Route path="/echallan" component={Echallan} />
          <Route path="/contact" component={Contact} />
          <Route path="/about" component={About} />
          <Route path="/blog" component={Blog} />
          <Route path="/faq" component={Faq} />
          <Route path="/warranty" component={Warranty} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
