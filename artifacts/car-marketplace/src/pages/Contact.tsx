import { useState } from "react";
import { Phone, Mail, MapPin, Clock, MessageSquare, CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const OFFICES = [
  { city: "Bengaluru (HQ)", address: "42, 5th Block, Koramangala, Bengaluru – 560034", phone: "080-6969-4200", email: "blr@autoprime.in" },
  { city: "Mumbai", address: "Plot 8, MIDC, Andheri West, Mumbai – 400053", phone: "022-6969-4300", email: "mum@autoprime.in" },
  { city: "Delhi NCR", address: "Sector 37D, Gurugram, Haryana – 122001", phone: "011-6969-4400", email: "del@autoprime.in" },
];

const TOPICS = ["Buy a Car", "Sell My Car", "Financing & EMI", "Car Services", "Inspection Report", "RC Transfer", "Complaint / Feedback", "Partnership", "Other"];

export default function Contact() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", phone: "", email: "", topic: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    toast({ title: "Message Sent!", description: "Our team will reach out within 2 business hours." });
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-950 to-blue-950 text-white py-14">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-4 bg-blue-500/20 text-blue-300 border-blue-500/30">We're here to help</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Contact Us</h1>
          <p className="text-slate-300 max-w-xl mx-auto">Have a question, feedback, or need help with your car purchase or sale? Our team responds within 2 hours.</p>
        </div>
      </section>

      {/* Quick contacts */}
      <section className="py-10 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <a href="tel:18002026465" className="flex flex-col items-center gap-2 hover:bg-white/10 p-4 rounded-xl transition-colors">
              <Phone className="w-6 h-6" />
              <div><p className="font-semibold">Call Us</p><p className="text-primary-foreground/80 text-sm">1800-202-6465</p><p className="text-primary-foreground/60 text-xs">Mon–Sat 9 AM–7 PM (Free)</p></div>
            </a>
            <a href="mailto:support@autoprime.in" className="flex flex-col items-center gap-2 hover:bg-white/10 p-4 rounded-xl transition-colors">
              <Mail className="w-6 h-6" />
              <div><p className="font-semibold">Email Us</p><p className="text-primary-foreground/80 text-sm">support@autoprime.in</p><p className="text-primary-foreground/60 text-xs">Reply within 4 business hours</p></div>
            </a>
            <a href="https://wa.me/918001234567" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 hover:bg-white/10 p-4 rounded-xl transition-colors">
              <MessageSquare className="w-6 h-6" />
              <div><p className="font-semibold">WhatsApp</p><p className="text-primary-foreground/80 text-sm">+91 800-123-4567</p><p className="text-primary-foreground/60 text-xs">Instant chat support</p></div>
            </a>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
          {/* Contact form */}
          <div className="lg:col-span-3">
            <h2 className="text-2xl font-bold mb-2">Send Us a Message</h2>
            <p className="text-muted-foreground mb-6">Fill out the form and we'll get back to you shortly.</p>

            {submitted ? (
              <div className="bg-green-50 border border-green-200 rounded-2xl p-10 text-center">
                <CheckCircle2 className="w-14 h-14 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-green-800 mb-2">Message Received!</h3>
                <p className="text-green-700">We'll reach out to <strong>{form.phone || form.email}</strong> within 2 business hours.</p>
                <Button variant="outline" className="mt-6" onClick={() => { setSubmitted(false); setForm({ name: "", phone: "", email: "", topic: "", message: "" }); }}>Send Another</Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Full Name *</label>
                    <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Rahul Sharma" className="w-full px-4 py-2.5 text-sm border rounded-lg bg-muted/30 focus:outline-none focus:ring-2 focus:ring-primary/20" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Phone Number *</label>
                    <input required type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="98XXXXXXXX" className="w-full px-4 py-2.5 text-sm border rounded-lg bg-muted/30 focus:outline-none focus:ring-2 focus:ring-primary/20" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Email Address</label>
                  <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@email.com" className="w-full px-4 py-2.5 text-sm border rounded-lg bg-muted/30 focus:outline-none focus:ring-2 focus:ring-primary/20" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Topic *</label>
                  <select required value={form.topic} onChange={e => setForm(f => ({ ...f, topic: e.target.value }))} className="w-full px-4 py-2.5 text-sm border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/20">
                    <option value="">Select a topic</option>
                    {TOPICS.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Message *</label>
                  <textarea required value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} rows={5} placeholder="Describe your query or issue in detail..." className="w-full px-4 py-2.5 text-sm border rounded-lg bg-muted/30 focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none" />
                </div>
                <Button type="submit" size="lg" className="w-full">
                  <Send className="w-4 h-4 mr-2" /> Send Message
                </Button>
                <p className="text-xs text-muted-foreground text-center">We typically respond within 2 business hours · Mon–Sat 9 AM – 7 PM</p>
              </form>
            )}
          </div>

          {/* Offices */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Our Offices</h2>
              <p className="text-muted-foreground mb-6">Walk in or call your nearest AutoPrime office.</p>
            </div>
            {OFFICES.map(o => (
              <div key={o.city} className="bg-card border rounded-2xl p-5">
                <h3 className="font-semibold mb-3">{o.city}</h3>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-start gap-2"><MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />{o.address}</div>
                  <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-primary" /><a href={`tel:${o.phone}`} className="hover:text-foreground transition-colors">{o.phone}</a></div>
                  <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-primary" /><a href={`mailto:${o.email}`} className="hover:text-foreground transition-colors">{o.email}</a></div>
                  <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-primary" />Mon–Sat, 9 AM – 7 PM</div>
                </div>
              </div>
            ))}
            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5">
              <h3 className="font-semibold mb-2">Grievance Officer</h3>
              <p className="text-sm text-muted-foreground">For escalations: <strong>Vikram Mehta</strong>, VP – Customer Experience</p>
              <a href="mailto:grievance@autoprime.in" className="text-sm text-primary hover:underline">grievance@autoprime.in</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
