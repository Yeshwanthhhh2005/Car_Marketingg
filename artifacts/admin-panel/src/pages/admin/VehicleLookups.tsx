import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FileSearch } from "lucide-react";
import { Topbar, EmptyState } from "@/components/admin/Topbar";
import { StatCard } from "@/components/admin/StatCard";
import { Pagination } from "@/components/admin/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { adminApi } from "@/lib/api";

const TYPES = ["", "rc", "echallan"];

export default function VehicleLookupsPage() {
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState("");

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-vehicle-lookups", page, typeFilter],
    queryFn: () => adminApi.vehicleLookups.list({ page, type: typeFilter, limit: 30 }),
  });

  const rcSummary = data?.summary?.find((s) => s.lookupType === "rc");
  const echallanSummary = data?.summary?.find((s) => s.lookupType === "echallan");

  return (
    <div>
      <Topbar
        title="Vehicle Lookups"
        description="Cached RC and e-Challan API calls. Use to monitor vendor cost."
        onRefresh={() => refetch()}
        rightSlot={
          <select value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
            className="text-sm border rounded-lg px-2 py-2 bg-card capitalize">
            {TYPES.map((t) => <option key={t} value={t}>{t || "All types"}</option>)}
          </select>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={FileSearch} tone="blue"   label="RC lookups (all time)"   value={rcSummary?.count ?? 0} hint={`${rcSummary?.last24h ?? 0} in last 24h`} loading={isLoading} />
        <StatCard icon={FileSearch} tone="green"  label="RC lookups (last 7d)"    value={rcSummary?.last7d ?? 0} loading={isLoading} />
        <StatCard icon={FileSearch} tone="purple" label="e-Challan lookups"        value={echallanSummary?.count ?? 0} hint={`${echallanSummary?.last24h ?? 0} in last 24h`} loading={isLoading} />
        <StatCard icon={FileSearch} tone="orange" label="e-Challan (last 7d)"      value={echallanSummary?.last7d ?? 0} loading={isLoading} />
      </div>

      <div className="bg-card border rounded-2xl p-4 mb-4 text-sm">
        <p className="text-muted-foreground">
          Cache TTL: <strong>7 days for RC</strong>, <strong>6 hours for e-Challan</strong>. Repeat lookups within these
          windows are served from cache and do not consume vendor credits.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-12 rounded-xl" />)}</div>
      ) : !data?.lookups.length ? (
        <EmptyState icon={FileSearch} title="No lookups yet" description="Users haven't checked any RC or e-challan records." />
      ) : (
        <>
          <div className="bg-card border rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Registration</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Type</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Provider</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Requested by</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Fetched at</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.lookups.map((l) => (
                  <tr key={l.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-mono">{l.registrationNumber}</td>
                    <td className="px-4 py-3 capitalize">{l.lookupType}</td>
                    <td className="px-4 py-3 capitalize text-muted-foreground">{l.provider}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{l.requestedBy ? `User #${l.requestedBy}` : "—"}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(l.fetchedAt).toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
