import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "blue" | "green" | "purple" | "orange" | "red" | "slate";
  delta?: string;
  loading?: boolean;
  hint?: string;
}

const TONE_BG: Record<string, string> = {
  blue:   "bg-blue-50 dark:bg-blue-950/30 text-blue-500",
  green:  "bg-green-50 dark:bg-green-950/30 text-green-500",
  purple: "bg-purple-50 dark:bg-purple-950/30 text-purple-500",
  orange: "bg-orange-50 dark:bg-orange-950/30 text-orange-500",
  red:    "bg-red-50 dark:bg-red-950/30 text-red-500",
  slate:  "bg-slate-50 dark:bg-slate-950/30 text-slate-500",
};

export function StatCard({ label, value, icon: Icon, tone = "blue", delta, loading, hint }: StatCardProps) {
  return (
    <div className="bg-card border rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${TONE_BG[tone]}`}>
          <Icon className="w-5 h-5" />
        </div>
        {delta && <Badge variant="secondary" className="text-xs text-green-600">{delta}</Badge>}
      </div>
      <div className="text-2xl font-bold">{loading ? <Skeleton className="h-7 w-16" /> : value}</div>
      <div className="text-xs text-muted-foreground mt-1">{label}</div>
      {hint && <div className="text-[10px] text-muted-foreground/70 mt-0.5">{hint}</div>}
    </div>
  );
}
