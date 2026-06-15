import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Banknote, CheckCircle2, XCircle, X } from "lucide-react";
import { Topbar, EmptyState } from "@/components/admin/Topbar";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { StatCard } from "@/components/admin/StatCard";
import { Pagination } from "@/components/admin/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { adminApi, type FinancingApp } from "@/lib/api";

const STATUSES = ["", "submitted", "under_review", "approved", "rejected", "disbursed", "cancelled"];

export default function FinancingPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<FinancingApp | null>(null);
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-financing", page, statusFilter],
    queryFn: () => adminApi.financing.list({ page, status: statusFilter, limit: 20 }),
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: number; body: any }) => adminApi.financing.update(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-financing"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      toast({ title: "Application updated" });
      setSelected(null);
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const sum = (s: string) => data?.summary?.find((x) => x.status === s)?.count ?? 0;

  return (
    <div className="relative">
      <Topbar
        title="Financing Applications"
        description="Loan applications forwarded to partner banks"
        onRefresh={() => refetch()}
        rightSlot={
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="text-sm border rounded-lg px-2 py-2 bg-card capitalize">
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ") || "All statuses"}</option>)}
          </select>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Banknote} tone="orange" label="Submitted"   value={sum("submitted")}    loading={isLoading} />
        <StatCard icon={Banknote} tone="blue"   label="Under review" value={sum("under_review")} loading={isLoading} />
        <StatCard icon={Banknote} tone="green"  label="Approved"    value={sum("approved") + sum("disbursed")} loading={isLoading} />
        <StatCard icon={Banknote} tone="red"    label="Rejected"    value={sum("rejected")}     loading={isLoading} />
      </div>

      {isLoading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : !data?.applications.length ? (
        <EmptyState icon={Banknote} title="No loan applications" description="Buyers submit these from the financing page on a car." />
      ) : (
        <>
          <div className="bg-card border rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Customer</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Car</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">Loan / Tenure</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">Income</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Partner</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.applications.map((a) => (
                  <tr key={a.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="font-medium">{a.userName ?? `User #${a.userId}`}</div>
                      <div className="text-xs text-muted-foreground">{a.userPhone ?? "—"}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="truncate max-w-[200px]">{a.carTitle ?? `Car #${a.carId}`}</div>
                      <div className="text-xs text-muted-foreground">₹{(a.carPrice / 100000).toFixed(1)}L</div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="font-medium">₹{(a.loanAmount / 100000).toFixed(1)}L</div>
                      <div className="text-xs text-muted-foreground">{a.tenureMonths}m</div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div>₹{a.monthlyIncome.toLocaleString("en-IN")}/m</div>
                      <div className="text-xs text-muted-foreground capitalize">{a.employmentType.replace(/_/g, " ")}</div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                    <td className="px-4 py-3 text-xs">{a.partnerBank ?? "—"}</td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setSelected(a)}>
                        Review
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}

      {selected && (
        <div className="fixed inset-0 bg-black/40 z-30 flex justify-end" onClick={() => setSelected(null)}>
          <div className="w-full max-w-md bg-card h-full overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold">Application #{selected.id}</h2>
                <p className="text-xs text-muted-foreground">{selected.partnerBank ?? "No partner assigned"}</p>
              </div>
              <Button variant="ghost" size="sm" className="w-7 h-7 p-0" onClick={() => setSelected(null)}>
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-3 text-sm">
              <DetailRow label="Status" value={<StatusBadge status={selected.status} />} />
              <DetailRow label="Customer" value={`${selected.userName ?? `#${selected.userId}`} · ${selected.userPhone ?? "—"}`} />
              <DetailRow label="Car" value={`${selected.carTitle ?? `#${selected.carId}`} · ₹${(selected.carPrice / 100000).toFixed(1)}L`} />
              <DetailRow label="Down payment" value={`₹${selected.downPayment.toLocaleString("en-IN")}`} />
              <DetailRow label="Loan amount" value={`₹${selected.loanAmount.toLocaleString("en-IN")}`} />
              <DetailRow label="Tenure" value={`${selected.tenureMonths} months`} />
              <DetailRow label="Monthly income" value={`₹${selected.monthlyIncome.toLocaleString("en-IN")}`} />
              <DetailRow label="Employment" value={<span className="capitalize">{selected.employmentType.replace(/_/g, " ")}</span>} />
              <DetailRow label="Partner ref" value={<code className="text-xs">{selected.partnerApplicationId ?? "—"}</code>} />
              {selected.approvedAmount != null && <DetailRow label="Approved amount" value={`₹${selected.approvedAmount.toLocaleString("en-IN")}`} />}
              {selected.approvedRate != null && <DetailRow label="Approved rate" value={`${selected.approvedRate}%`} />}
              {selected.rejectionReason && <DetailRow label="Rejection reason" value={<span className="text-red-600">{selected.rejectionReason}</span>} />}
              <DetailRow label="Submitted" value={selected.createdAt ? new Date(selected.createdAt).toLocaleString("en-IN") : "—"} />
            </div>

            {["submitted", "under_review"].includes(selected.status) && (
              <div className="mt-6 border-t pt-4 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground">Manual override</p>
                <Button className="w-full" disabled={update.isPending}
                  onClick={() => {
                    const amt = Number(prompt("Approved amount (₹)?", String(selected.loanAmount)) ?? 0);
                    const rate = Number(prompt("Interest rate (%)?", "9.5") ?? 0);
                    const bank = prompt("Partner bank?", selected.partnerBank ?? "HDFC Bank") ?? selected.partnerBank;
                    update.mutate({ id: selected.id, body: { status: "approved", approvedAmount: amt, approvedRate: rate, partnerBank: bank } });
                  }}>
                  <CheckCircle2 className="w-4 h-4 mr-1" /> Approve
                </Button>
                <Button variant="outline" className="w-full text-destructive" disabled={update.isPending}
                  onClick={() => {
                    const reason = prompt("Rejection reason?") ?? "Application rejected";
                    update.mutate({ id: selected.id, body: { status: "rejected", rejectionReason: reason } });
                  }}>
                  <XCircle className="w-4 h-4 mr-1" /> Reject
                </Button>
              </div>
            )}

            {selected.status === "approved" && (
              <div className="mt-6 border-t pt-4">
                <Button className="w-full" disabled={update.isPending}
                  onClick={() => update.mutate({ id: selected.id, body: { status: "disbursed" } })}>
                  Mark Disbursed
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-2 border-b last:border-0">
      <dt className="text-xs text-muted-foreground w-32 flex-shrink-0">{label}</dt>
      <dd className="flex-1 min-w-0">{value}</dd>
    </div>
  );
}
