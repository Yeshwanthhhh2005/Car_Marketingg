import { useState } from "react";
import { MessageCircle, X, Send, Phone, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";

const QUICK_REPLIES = [
  "I want to buy a car",
  "I want to sell my car",
  "Check loan eligibility",
  "Book a test drive",
  "Track my order",
];

const BOT_RESPONSES: Record<string, string> = {
  "I want to buy a car": "Great! You can browse our 1,200+ certified cars at /cars. Need help with filters or recommendations?",
  "I want to sell my car": "We make selling easy — get a free AI valuation in seconds! Visit /sell or enter your reg number. Our inspector comes to your home.",
  "Check loan eligibility": "AutoPrime Finance offers loans starting at 7.5% p.a. with pre-approval in 20 minutes. Visit /financing to check your eligibility.",
  "Book a test drive": "You can book a free test drive — at your home or at our Car Hub — on any car's detail page. Which car are you interested in?",
  "Track my order": "To track your purchase or inspection status, please sign in to your dashboard at /dashboard or call us at 1800-202-6465.",
};

type Message = { from: "user" | "bot"; text: string };

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { from: "bot", text: "Hi! I'm AutoPrime Assistant. How can I help you today? 👋" },
  ]);
  const [input, setInput] = useState("");

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { from: "user", text };
    const botReply: Message = {
      from: "bot",
      text: BOT_RESPONSES[text] ?? "Thanks for reaching out! For detailed assistance, please call us at 1800-202-6465 (Mon–Sat, 9 AM–7 PM) or visit our Contact page.",
    };
    setMessages(prev => [...prev, userMsg, botReply]);
    setInput("");
  };

  return (
    <div className="fixed bottom-6 right-6 z-[70] flex flex-col items-end gap-3">
      {/* Chat panel */}
      {open && (
        <div className="w-80 bg-background border rounded-2xl shadow-2xl flex flex-col overflow-hidden" style={{ maxHeight: "460px" }}>
          {/* Header */}
          <div className="bg-primary text-primary-foreground px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-sm">AutoPrime Support</p>
                <p className="text-xs text-primary-foreground/70">Typically replies instantly</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ maxHeight: "260px" }}>
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${m.from === "user" ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-muted rounded-bl-sm"}`}>
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          {/* Quick replies */}
          {messages.length <= 2 && (
            <div className="px-3 pb-2 flex flex-wrap gap-1.5">
              {QUICK_REPLIES.map(r => (
                <button
                  key={r}
                  onClick={() => sendMessage(r)}
                  className="text-xs bg-primary/10 text-primary border border-primary/20 rounded-full px-2.5 py-1 hover:bg-primary/20 transition-colors"
                >
                  {r}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="border-t p-3 flex gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendMessage(input)}
              placeholder="Type a message..."
              className="flex-1 text-sm px-3 py-2 border rounded-lg bg-muted/30 focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <Button size="icon" className="h-9 w-9 flex-shrink-0" onClick={() => sendMessage(input)} disabled={!input.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </div>

          {/* WhatsApp option */}
          <a
            href="https://wa.me/918001234567"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 py-2.5 text-xs text-green-700 bg-green-50 border-t hover:bg-green-100 transition-colors"
          >
            <Phone className="w-3.5 h-3.5" /> Continue on WhatsApp
          </a>
        </div>
      )}

      {/* Toggle button */}
      <button
        onClick={() => setOpen(v => !v)}
        className="w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform relative"
        aria-label="Open chat"
      >
        {open ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
        {!open && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-background" />
        )}
      </button>
    </div>
  );
}
