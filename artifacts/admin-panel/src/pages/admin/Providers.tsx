import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, AlertTriangle, ServerCog } from "lucide-react";
import { Topbar } from "@/components/admin/Topbar";
import { Skeleton } from "@/components/ui/skeleton";
import { adminApi } from "@/lib/api";

const STUB_BG = "bg-amber-50 dark:bg-amber-950/40 border-amber-200 text-amber-800 dark:text-amber-300";
const REAL_BG = "bg-green-50 dark:bg-green-950/40 border-green-200 text-green-800 dark:text-green-300";

export default function ProvidersPage() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-providers"],
    queryFn: () => adminApi.providers(),
  });

  if (isLoading || !data) {
    return (
      <div>
        <Topbar title="Providers" description="Active integrations and their config" />
        <div className="grid grid-cols-2 gap-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}</div>
      </div>
    );
  }

  const cards = [
    {
      title: "Payments",
      provider: data.payments.active,
      env: data.payments.env,
      isReal: data.payments.active !== "stub",
      fields: [
        ["Cashfree App ID", data.payments.cashfreeAppId],
        ["Webhook Secret",  data.payments.webhookSecret],
        ["Mode",            data.payments.env],
      ],
      help: "Cashfree v3 Orders API. Webhook URL: /api/payments/webhook.",
    },
    {
      title: "VAHAN / e-Challan",
      provider: data.vahan.active,
      isReal: data.vahan.active !== "stub",
      fields: [["Surepass API Key", data.vahan.surepassApiKey]],
      help: "RC lookups cached 7d, e-Challan 6h.",
    },
    {
      title: "KYC (PAN / Aadhaar / DL)",
      provider: data.kyc.active,
      isReal: data.kyc.active !== "stub",
      fields: [["KYC_PROVIDER choice", data.kyc.choice]],
      help: "Stub OTP for Aadhaar is `123456`.",
    },
    {
      title: "Lending",
      provider: data.lending.active,
      isReal: data.lending.active !== "stub",
      fields: [["LENDING_PROVIDER choice", data.lending.choice]],
      help: "Stub uses FOIR rule (EMI < 40% income). Real bank adapters TBD.",
    },
    {
      title: "Valuation engine",
      provider: data.valuation.active,
      isReal: true,
      fields: [],
      help: "Heuristic engine blends depreciation with comparable AutoPrime listings.",
    },
    {
      title: "OTP / SMS (MSG91)",
      provider: data.sms.msg91AuthKey ? "msg91" : "console",
      isReal: !!data.sms.msg91AuthKey,
      fields: [
        ["Auth key", data.sms.msg91AuthKey],
        ["Template", data.sms.msg91TemplateId],
      ],
      help: "Without keys, OTPs are printed to the server console.",
    },
    {
      title: "Email (Resend)",
      provider: data.email.resendApiKey ? "resend" : "console",
      isReal: !!data.email.resendApiKey,
      fields: [
        ["API Key", data.email.resendApiKey],
        ["From",    data.email.from],
      ],
      help: "Without keys, email payloads are logged.",
    },
    {
      title: "Image storage",
      provider: data.storage.cloudinaryCloud ? "cloudinary" : "disabled",
      isReal: !!data.storage.cloudinaryCloud,
      fields: [["Cloud name", data.storage.cloudinaryCloud]],
      help: "Returns 503 for uploads when not configured.",
    },
    {
      title: "Cache / sessions",
      provider: data.cache.redisUrl ? "redis" : "in-memory",
      isReal: !!data.cache.redisUrl,
      fields: [],
      help: "OTPs + Aadhaar sessions. Required for multi-instance production.",
    },
  ];

  return (
    <div>
      <Topbar
        title="Providers"
        description="Live integration status. Stub providers run safely without vendor keys."
        onRefresh={() => refetch()}
        rightSlot={
          <span className={`text-xs px-2 py-1 rounded-full border ${data.nodeEnv === "production" ? "bg-red-50 text-red-700 border-red-200" : "bg-amber-50 text-amber-700 border-amber-200"} capitalize`}>
            NODE_ENV: {data.nodeEnv}
          </span>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <div key={card.title} className="bg-card border rounded-2xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${card.isReal ? "bg-green-100 dark:bg-green-950/40" : "bg-amber-100 dark:bg-amber-950/40"}`}>
                  {card.isReal ? <CheckCircle2 className="w-4 h-4 text-green-600" /> : <AlertTriangle className="w-4 h-4 text-amber-600" />}
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{card.title}</h3>
                  <p className="text-xs text-muted-foreground capitalize">{card.provider}</p>
                </div>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full border ${card.isReal ? REAL_BG : STUB_BG} capitalize`}>
                {card.isReal ? "live" : "stub"}
              </span>
            </div>

            {card.fields.length > 0 && (
              <dl className="space-y-1.5 text-xs mb-3">
                {card.fields.map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className={`font-mono truncate ml-2 ${v ? "" : "text-muted-foreground italic"}`}>{v ?? "not set"}</dd>
                  </div>
                ))}
              </dl>
            )}

            <p className="text-[11px] text-muted-foreground leading-snug">{card.help}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border rounded-2xl p-5 mt-6">
        <div className="flex items-start gap-3">
          <ServerCog className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium mb-1">Switching providers</p>
            <p className="text-muted-foreground text-xs leading-relaxed">
              All providers are env-driven. Set the relevant env vars (see <code>.env.example</code>) and restart the API server.
              Stubs are automatically used when credentials are missing — never silently in production once env is set.
              For payments, configure the webhook URL in the Cashfree dashboard to <code>/api/payments/webhook</code> and set <code>CASHFREE_WEBHOOK_SECRET</code>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
