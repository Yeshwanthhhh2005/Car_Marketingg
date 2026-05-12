import { useState } from "react";
import { useLocation } from "wouter";
import { useLogin, useRegister, useVerifyOtp } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Car, Shield, Star, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const loginSchema = z.object({
  email: z.string().email("Valid email required"),
  password: z.string().min(1, "Password required"),
});

const registerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Valid phone number required"),
  email: z.string().email("Valid email required").optional().or(z.literal("")),
  password: z.string().min(6, "Minimum 6 characters"),
  role: z.enum(["buyer", "seller"]),
});

const otpSchema = z.object({ otp: z.string().length(6, "6-digit OTP required") });

export default function Login() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [showOtp, setShowOtp] = useState(false);
  const [phone, setPhone] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const login = useLogin();
  const register = useRegister();
  const verifyOtp = useVerifyOtp();

  const loginForm = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });
  const registerForm = useForm({ resolver: zodResolver(registerSchema), defaultValues: { name: "", phone: "", email: "", password: "", role: "buyer" as const } });
  const otpForm = useForm({ resolver: zodResolver(otpSchema), defaultValues: { otp: "" } });

  const handleLogin = (data: z.infer<typeof loginSchema>) => {
    login.mutate(
      { data: { email: data.email, password: data.password } },
      {
        onSuccess: (res) => {
          localStorage.setItem("auth_token", res.token);
          localStorage.setItem("auth_user", JSON.stringify(res.user));
          toast({ title: "Welcome back!" });
          setLocation(res.user.role === "seller" ? "/dashboard/seller" : "/dashboard");
        },
        onError: () => toast({ title: "Login failed", variant: "destructive" }),
      }
    );
  };

  const handleRegister = (data: z.infer<typeof registerSchema>) => {
    setPhone(data.phone);
    register.mutate(
      { data: { name: data.name, phone: data.phone, email: data.email || undefined, password: data.password, role: data.role } },
      {
        onSuccess: (res) => {
          localStorage.setItem("auth_token", res.token);
          localStorage.setItem("auth_user", JSON.stringify(res.user));
          toast({ title: "OTP sent to your phone!" });
          setShowOtp(true);
        },
        onError: () => toast({ title: "Registration failed", variant: "destructive" }),
      }
    );
  };

  const handleVerifyOtp = (data: z.infer<typeof otpSchema>) => {
    verifyOtp.mutate(
      { data: { phone, otp: data.otp } },
      {
        onSuccess: (res) => {
          localStorage.setItem("auth_token", res.token);
          localStorage.setItem("auth_user", JSON.stringify(res.user));
          toast({ title: "Account verified!" });
          setLocation(res.user.role === "seller" ? "/dashboard/seller" : "/dashboard");
        },
        onError: () => toast({ title: "Invalid OTP", variant: "destructive" }),
      }
    );
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200&q=80')", backgroundSize: "cover", backgroundPosition: "center" }} />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-16">
            <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
              <Car className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-2xl">AutoPrime</span>
          </div>
          <h2 className="text-4xl font-bold mb-4">India's most trusted used car platform</h2>
          <p className="text-slate-300 text-lg mb-10">Join 18,500+ customers who found their perfect car with complete confidence.</p>
          <div className="space-y-4">
            {[
              { icon: Shield, text: "200-point certified inspection on every car" },
              { icon: Star, text: "AI-powered valuation — best prices guaranteed" },
              { icon: CheckCircle2, text: "7-day return policy — no questions asked" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-slate-300">
                <Icon className="w-5 h-5 text-blue-400 flex-shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 p-4 bg-white/10 rounded-xl backdrop-blur-sm">
            <img src="https://i.pravatar.cc/40?img=12" alt="Customer" className="w-10 h-10 rounded-full" />
            <div>
              <p className="text-sm font-medium">"Bought my BMW 3 Series in 3 days. Zero hassle."</p>
              <p className="text-xs text-slate-400">Rahul V. · Mumbai</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-1">{showOtp ? "Verify OTP" : tab === "login" ? "Welcome back" : "Create account"}</h1>
            <p className="text-muted-foreground">{showOtp ? "Enter the 6-digit code sent to your phone" : tab === "login" ? "Sign in to your AutoPrime account" : "Start buying or selling your car today"}</p>
          </div>

          {!showOtp && (
            <div className="flex border rounded-xl p-1 mb-6 bg-muted/50">
              <button onClick={() => setTab("login")} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${tab === "login" ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`} data-testid="tab-login">Sign In</button>
              <button onClick={() => setTab("register")} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${tab === "register" ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`} data-testid="tab-register">Create Account</button>
            </div>
          )}

          {showOtp ? (
            <Form {...otpForm}>
              <form onSubmit={otpForm.handleSubmit(handleVerifyOtp)} className="space-y-4">
                <FormField control={otpForm.control} name="otp" render={({ field }) => (
                  <FormItem>
                    <FormLabel>OTP Code</FormLabel>
                    <FormControl><Input placeholder="000000" maxLength={6} className="text-center text-2xl tracking-widest h-14" data-testid="input-otp" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button type="submit" className="w-full" size="lg" disabled={verifyOtp.isPending} data-testid="button-verify-otp">
                  {verifyOtp.isPending ? "Verifying..." : "Verify OTP"}
                </Button>
              </form>
            </Form>
          ) : tab === "login" ? (
            <Form {...loginForm}>
              <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                <FormField control={loginForm.control} name="email" render={({ field }) => (
                  <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" placeholder="you@example.com" data-testid="input-email" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={loginForm.control} name="password" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input type={showPwd ? "text" : "password"} placeholder="••••••••" data-testid="input-password" {...field} />
                        <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">{showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button type="submit" className="w-full" size="lg" disabled={login.isPending} data-testid="button-submit-login">
                  {login.isPending ? "Signing in..." : "Sign In"}
                </Button>
              </form>
            </Form>
          ) : (
            <Form {...registerForm}>
              <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
                <FormField control={registerForm.control} name="name" render={({ field }) => (
                  <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="Rahul Verma" data-testid="input-name" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={registerForm.control} name="phone" render={({ field }) => (
                  <FormItem><FormLabel>Phone Number</FormLabel><FormControl><Input placeholder="+91 98765 43210" data-testid="input-phone" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={registerForm.control} name="email" render={({ field }) => (
                  <FormItem><FormLabel>Email (optional)</FormLabel><FormControl><Input type="email" placeholder="you@example.com" data-testid="input-register-email" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={registerForm.control} name="password" render={({ field }) => (
                  <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" placeholder="••••••••" data-testid="input-register-password" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={registerForm.control} name="role" render={({ field }) => (
                  <FormItem>
                    <FormLabel>I want to</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger data-testid="select-role"><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="buyer">Buy a car</SelectItem>
                        <SelectItem value="seller">Sell my car</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button type="submit" className="w-full" size="lg" disabled={register.isPending} data-testid="button-submit-register">
                  {register.isPending ? "Creating account..." : "Create Account"}
                </Button>
              </form>
            </Form>
          )}
        </div>
      </div>
    </div>
  );
}
