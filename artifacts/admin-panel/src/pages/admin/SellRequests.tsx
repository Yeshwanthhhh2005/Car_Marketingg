import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ShoppingBag, X } from "lucide-react";
import { Topbar, EmptyState } from "@/components/admin/Topbar";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Pagination } from "@/components/admin/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/api";

const STATUSES = ["", "valuation_pending", "inspection_scheduled", "offer_made", "pickup_scheduled", "completed", "rejected"];

export default function SellRequestsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-sell-listings", page, statusFilter],
    queryFn: () => adminApi.sellListings.list({ page, status: statusFilter, limit: 15 }),
  });

  const updateListing = useMutation({
    mutationFn: ({ id, body }: { id: number; body: any }) => adminApi.sellListings.update(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-sell-listings"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      toast({ title: "Listing updated" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  return (
    <div>
      <Topbar
        title="Sell Requests"
        description="Move a sell flow through valuation → inspection → offer → pickup"
        onRefresh={() => refetch()}
        rightSlot={
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="text-sm border rounded-lg px-2 py-2 bg-card capitalize"
          >
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ") || "All statuses"}</option>)}
          </select>
        }
      />

      {isLoading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : !data?.listings?.length ? (
        <EmptyState icon={ShoppingBag} title="No sell requests" description="Sellers haven't submitted any cars yet." />
      ) : (
        <>
          <div className="bg-card border rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Car</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Asking</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Offered</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Submitted</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.listings.map((l: any) => (
                  <tr key={l.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="font-medium">{l.year} {l.brand} {l.model}</div>
                      <div className="text-xs text-muted-foreground">{l.kmDriven.toLocaleString()} km · {l.city} {l.registrationNumber && `· ${l.registrationNumber}`}</div>
                    </td>
                    <td className="px-4 py-3 font-medium">₹{(l.askingPrice / 100000).toFixed(1)}L</td>
                    <td className="px-4 py-3">{l.offeredPrice ? `₹${(l.offeredPrice / 100000).toFixed(1)}L` : "—"}</td>
                    <td className="px-4 py-3"><StatusBadge status={l.status} /></td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{l.createdAt ? new Date(l.createdAt).toLocaleDateString("en-IN") : "—"}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5 flex-wrap">
                        {l.status === "valuation_pending" && (
                          <Button size="sm" className="h-7 text-xs" disabled={updateListing.isPending}
                            onClick={() => updateListing.mutate({ id: l.id, body: { status: "inspection_scheduled" } })}>
                            Schedule Inspection
                          </Button>
                        )}
                        {l.status === "inspection_scheduled" && (
                          <Button size="sm" className="h-7 text-xs" disabled={updateListing.isPending}
                            onClick={() => {
                              const offer = Math.round(l.askingPrice * 0.92);
                              const v = prompt(`Offer amount for ${l.brand} ${l.model}?`, String(offer));
                              if (v && !isNaN(Number(v))) {
                                updateListing.mutate({ id: l.id, body: { status: "offer_made", offeredPrice: Number(v) } });
                              }
                            }}>
                            Make Offer
                          </Button>
                        )}
                        {l.status === "offer_made" && (
                          <Button size="sm" className="h-7 text-xs" disabled={updateListing.isPending}
                            onClick={() => updateListing.mutate({ id: l.id, body: { status: "pickup_scheduled" } })}>
                            Schedule Pickup
                          </Button>
                        )}
                        {l.status === "pickup_scheduled" && (
                          <Button size="sm" className="h-7 text-xs" disabled={updateListing.isPending}
                            onClick={() => updateListing.mutate({ id: l.id, body: { status: "completed" } })}>
                            Mark Completed
                          </Button>
                        )}
                        {!["completed", "rejected"].includes(l.status) && (
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive"
                            onClick={() => updateListing.mutate({ id: l.id, body: { status: "rejected" } })}>
                            <X className="w-3.5 h-3.5" />
                          </Button>
                        )}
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
