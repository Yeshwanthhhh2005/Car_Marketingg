import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { FileCheck, RotateCcw, ExternalLink } from "lucide-react";
import { Topbar, EmptyState } from "@/components/admin/Topbar";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { StatCard } from "@/components/admin/StatCard";
import { Pagination } from "@/components/admin/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/api";

const STATUSES = ["", "pending", "verified", "rejected"];

export default function KycPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-kyc", page, statusFilter],
    queryFn: () => adminApi.kyc.list({ page, status: statusFilter, limit: 20 }),
  });

  const reset = useMutation({
    mutationFn: (userId: number) => adminApi.kyc.reset(userId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-kyc"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      toast({ title: "KYC reset — user can re-verify" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const sum = (s: string) => data?.summary?.find((x) => x.panStatus === s)?.count ?? 0;

  return (
    <div>
      <Topbar
        title="KYC Verifications"
        description="PAN, Aadhaar, and Driving Licence status across all users"
        onRefresh={() => refetch()}
        rightSlot={
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="text-sm border rounded-lg px-2 py-2 bg-card capitalize">
            {STATUSES.map((s) => <option key={s} value={s}>{s || "All PAN statuses"}</option>)}
          </select>
        }
      />

      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard icon={FileCheck} tone="green"  label="PAN verified" value={sum("verified")} loading={isLoading} />
        <StatCard icon={FileCheck} tone="orange" label="PAN pending"  value={sum("pending")}  loading={isLoading} />
        <StatCard icon={FileCheck} tone="red"    label="PAN rejected" value={sum("rejected")} loading={isLoading} />
      </div>

      {isLoading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : !data?.profiles.length ? (
        <EmptyState icon={FileCheck} title="No KYC profiles yet" description="Profiles are created the first time a user submits any KYC step." />
      ) : (
        <>
          <div className="bg-card border rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">User</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">PAN</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Aadhaar</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Driving Licence</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Provider</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Last update</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.profiles.map((k) => (
                  <tr key={k.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="font-medium">{k.userName ?? `User #${k.userId}`}</div>
                      <div className="text-xs text-muted-foreground">{k.userPhone ?? k.userEmail ?? "—"}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <StatusBadge status={k.panStatus} />
                        {k.panNumber && <div className="text-[10px] font-mono text-muted-foreground">{k.panNumber}</div>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <StatusBadge status={k.aadhaarStatus} />
                        {k.aadhaarLast4 && <div className="text-[10px] font-mono text-muted-foreground">XXXX-XXXX-{k.aadhaarLast4}</div>}
                      </div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={k.dlStatus} /></td>
                    <td className="px-4 py-3 text-xs text-muted-foreground capitalize">{k.provider}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{k.updatedAt ? new Date(k.updatedAt).toLocaleDateString("en-IN") : "—"}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <Link href={`/users/${k.userId}`}>
                          <Button size="sm" variant="outline" className="h-7 text-xs"><ExternalLink className="w-3 h-3 mr-1" /> User</Button>
                        </Link>
                        <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive" disabled={reset.isPending}
                          onClick={() => {
                            if (confirm(`Reset KYC for ${k.userName ?? `user #${k.userId}`}? They'll need to re-verify everything.`)) {
                              reset.mutate(k.userId);
                            }
                          }}>
                          <RotateCcw className="w-3 h-3 mr-1" /> Reset
                        </Button>
                      </div>
                    </td>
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
