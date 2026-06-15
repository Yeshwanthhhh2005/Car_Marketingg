import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CreditCard, RotateCcw, X } from "lucide-react";
import { Topbar, EmptyState } from "@/components/admin/Topbar";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { StatCard } from "@/components/admin/StatCard";
import { Pagination } from "@/components/admin/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { adminApi, type PaymentRow } from "@/lib/api";

const STATUSES = ["", "created", "pending", "success", "failed", "refunded"];
const PURPOSES = ["", "token_booking", "full_payment", "inspection_fee", "financing_processing"];

export default function PaymentsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [purposeFilter, setPurposeFilter] = useState("");
  const [selected, setSelected] = useState<PaymentRow | null>(null);
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-payments", page, statusFilter, purposeFilter],
    queryFn: () => adminApi.payments.list({ page, status: statusFilter, purpose: purposeFilter, limit: 20 }),
  });

  const refund = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) => adminApi.payments.markRefunded(id, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-payments"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      toast({ title: "Marked refunded", description: "Issue the actual refund in the Cashfree dashboard." });
      setSelected(null);
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const findSummary = (status: string) => data?.summary?.find((s) => s.status === status);
  const success = findSummary("success");
  const failed  = findSummary("failed");
  const refunded = findSummary("refunded");
  const pending = findSummary("pending");

  return (
    <div className="relative">
      <Topbar
        title="Payments"
        description="Cashfree transactions with webhook-driven status updates"
        onRefresh={() => refetch()}
        rightSlot={
          <div className="flex items-center gap-2">
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="text-sm border rounded-lg px-2 py-2 bg-card capitalize">
              {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ") || "All statuses"}</option>)}
            </select>
            <select value={purposeFilter} onChange={(e) => { setPurposeFilter(e.target.value); setPage(1); }}
              className="text-sm border rounded-lg px-2 py-2 bg-card capitalize">
              {PURPOSES.map((p) => <option key={p} value={p}>{p.replace(/_/g, " ") || "All purposes"}</option>)}
            </select>
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={CreditCard} tone="green"  label="Successful" value={success?.count ?? 0} hint={`₹${((success?.volume ?? 0) / 100000).toFixed(1)}L`} loading={isLoading} />
        <StatCard icon={CreditCard} tone="orange" label="Pending"    value={pending?.count ?? 0} loading={isLoading} />
        <StatCard icon={CreditCard} tone="red"    label="Failed"     value={failed?.count ?? 0}  loading={isLoading} />
        <StatCard icon={CreditCard} tone="purple" label="Refunded"   value={refunded?.count ?? 0} hint={`₹${((refunded?.volume ?? 0) / 100000).toFixed(1)}L`} loading={isLoading} />
      </div>

      {isLoading ? (
        <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14 rounded-xl" />)}</div>
      ) : !data?.payments.length ? (
        <EmptyState icon={CreditCard} title="No payments yet" description="Create one from the marketplace to see it here." />
      ) : (
        <>
          <div className="bg-card border rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Customer</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Purpose</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">Amount</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Provider Order ID</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Created</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.payments.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="font-medium">{p.userName ?? `User #${p.userId}`}</div>
                      <div className="text-xs text-muted-foreground">{p.userPhone ?? "—"}</div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground capitalize">{p.purpose.replace(/_/g, " ")}</td>
                    <td className="px-4 py-3 text-right font-medium">₹{p.amount.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                    <td className="px-4 py-3 text-xs font-mono text-muted-foreground truncate max-w-[180px]">{p.providerOrderId ?? "—"}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{p.createdAt ? new Date(p.createdAt).toLocaleString("en-IN") : "—"}</td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setSelected(p)}>
                        Details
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

      {/* Details drawer */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 z-30 flex justify-end" onClick={() => setSelected(null)}>
          <div className="w-full max-w-md bg-card h-full overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold">Payment #{selected.id}</h2>
                <p className="text-xs text-muted-foreground">{selected.provider}</p>
              </div>
              <Button variant="ghost" size="sm" className="w-7 h-7 p-0" onClick={() => setSelected(null)}>
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-3 text-sm">
              <DetailRow label="Status" value={<StatusBadge status={selected.status} />} />
              <DetailRow label="Amount" value={`₹${selected.amount.toLocaleString("en-IN")} ${selected.currency}`} />
              <DetailRow label="Purpose" value={<span className="capitalize">{selected.purpose.replace(/_/g, " ")}</span>} />
              <DetailRow label="Customer" value={selected.userName ?? `#${selected.userId}`} />
              <DetailRow label="Phone" value={selected.userPhone ?? "—"} />
              <DetailRow label="Provider order ID" value={<code className="text-xs">{selected.providerOrderId ?? "—"}</code>} />
              <DetailRow label="Provider payment ID" value={<code className="text-xs">{selected.providerPaymentId ?? "—"}</code>} />
              <DetailRow label="Session ID" value={<code className="text-xs break-all">{selected.paymentSessionId ?? "—"}</code>} />
              {selected.carId && <DetailRow label="Car" value={`#${selected.carId}`} />}
              {selected.testDriveId && <DetailRow label="Test drive" value={`#${selected.testDriveId}`} />}
              {selected.sellListingId && <DetailRow label="Sell listing" value={`#${selected.sellListingId}`} />}
              {selected.failureReason && <DetailRow label="Failure reason" value={<span className="text-red-600">{selected.failureReason}</span>} />}
              <DetailRow label="Created" value={selected.createdAt ? new Date(selected.createdAt).toLocaleString("en-IN") : "—"} />
              <DetailRow label="Updated" value={selected.updatedAt ? new Date(selected.updatedAt).toLocaleString("en-IN") : "—"} />
            </div>

            {selected.status === "success" && (
              <div className="mt-6 border-t pt-4">
                <p className="text-xs text-muted-foreground mb-2">Marking this payment refunded only updates our DB. Issue the actual refund in the Cashfree dashboard.</p>
                <Button variant="outline" className="w-full" disabled={refund.isPending}
                  onClick={() => {
                    const reason = prompt("Refund reason?") ?? "Manual refund";
                    refund.mutate({ id: selected.id, reason });
                  }}>
                  <RotateCcw className="w-4 h-4 mr-1" /> Mark as refunded
                </Button>
              </div>
            )}

            <div className="mt-6 border-t pt-4">
              <p className="text-xs font-semibold text-muted-foreground mb-2">Provider metadata</p>
              <pre className="text-[10px] bg-muted/40 p-3 rounded overflow-x-auto max-h-64">
                {JSON.stringify(selected.metadata, null, 2)}
              </pre>
            </div>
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
