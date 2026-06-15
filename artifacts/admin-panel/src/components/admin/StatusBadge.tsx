import { Badge } from "@/components/ui/badge";

const TONE: Record<string, string> = {
  // success-ish
  success:   "bg-green-100 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-300",
  available: "bg-green-100 text-green-700 border-green-200",
  approved:  "bg-green-100 text-green-700 border-green-200",
  completed: "bg-green-100 text-green-700 border-green-200",
  verified:  "bg-green-100 text-green-700 border-green-200",
  paid:      "bg-green-100 text-green-700 border-green-200",
  disbursed: "bg-green-100 text-green-700 border-green-200",
  active:    "bg-green-100 text-green-700 border-green-200",

  // info-ish
  pending:           "bg-amber-100 text-amber-700 border-amber-200",
  submitted:         "bg-amber-100 text-amber-700 border-amber-200",
  under_review:      "bg-amber-100 text-amber-700 border-amber-200",
  valuation_pending: "bg-amber-100 text-amber-700 border-amber-200",
  scheduled:         "bg-amber-100 text-amber-700 border-amber-200",
  in_progress:       "bg-blue-100 text-blue-700 border-blue-200",
  offer_made:        "bg-blue-100 text-blue-700 border-blue-200",
  inspection_scheduled: "bg-blue-100 text-blue-700 border-blue-200",
  pickup_scheduled:  "bg-blue-100 text-blue-700 border-blue-200",
  created:           "bg-slate-100 text-slate-700 border-slate-200",

  // failure
  failed:    "bg-red-100 text-red-700 border-red-200",
  rejected:  "bg-red-100 text-red-700 border-red-200",
  cancelled: "bg-red-100 text-red-700 border-red-200",
  refunded:  "bg-purple-100 text-purple-700 border-purple-200",
  sold:      "bg-slate-200 text-slate-700 border-slate-300",
};

export function StatusBadge({ status }: { status: string }) {
  const cls = TONE[status] ?? "bg-slate-100 text-slate-700 border-slate-200";
  const label = status.replace(/_/g, " ");
  return (
    <Badge variant="outline" className={`capitalize text-xs ${cls}`}>
      {label}
    </Badge>
  );
}
