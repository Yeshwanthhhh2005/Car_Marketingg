import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Shield, Trash2 } from "lucide-react";
import { Topbar } from "@/components/admin/Topbar";
import { SidebarSearch } from "@/components/admin/Sidebar";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Pagination } from "@/components/admin/Pagination";
import { EmptyState } from "@/components/admin/Topbar";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/api";
import { Car as CarIcon } from "lucide-react";

const STATUSES = ["", "pending", "available", "sold", "rejected"];

export default function CarsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-cars", page, search, statusFilter],
    queryFn: () => adminApi.cars.list({ page, q: search, status: statusFilter, limit: 15 }),
  });

  const updateCar = useMutation({
    mutationFn: ({ id, body }: { id: number; body: any }) => adminApi.cars.update(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-cars"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      toast({ title: "Car updated" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const removeCar = useMutation({
    mutationFn: (id: number) => adminApi.cars.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-cars"] });
      toast({ title: "Car deleted" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  return (
    <div>
      <Topbar
        title="Manage Cars"
        description="Approve, certify, and feature live listings"
        onRefresh={() => refetch()}
        rightSlot={
          <div className="flex items-center gap-2">
            <SidebarSearch value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Brand / model…" />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="text-sm border rounded-lg px-2 py-2 bg-card"
            >
              {STATUSES.map((s) => <option key={s} value={s}>{s || "All statuses"}</option>)}
            </select>
          </div>
        }
      />

      {isLoading ? (
        <div className="space-y-3">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : !data?.cars.length ? (
        <EmptyState icon={CarIcon} title="No cars found" description={search || statusFilter ? "Try a different filter." : "No cars in catalogue yet."} />
      ) : (
        <>
          <div className="bg-card border rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Car</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Price</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">City</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Score</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.cars.map((car) => (
                  <tr key={car.id} className="hover:bg-muted/30 transition-colors" data-testid={`row-car-${car.id}`}>
                    <td className="px-4 py-3">
                      <div className="font-medium truncate max-w-[260px]">{car.title}</div>
                      <div className="text-xs text-muted-foreground">{car.year} · {car.fuelType} · {car.transmission}</div>
                    </td>
                    <td className="px-4 py-3 font-medium">₹{(car.price / 100000).toFixed(1)}L</td>
                    <td className="px-4 py-3 text-muted-foreground">{car.city}</td>
                    <td className="px-4 py-3"><StatusBadge status={car.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <span>{car.inspectionScore?.toFixed(0) ?? "—"}</span>
                        {car.isCertified && <Shield className="w-3 h-3 text-primary" />}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5 flex-wrap">
                        {car.status !== "available" && (
                          <Button size="sm" variant="outline" className="h-7 text-xs"
                            disabled={updateCar.isPending}
                            onClick={() => updateCar.mutate({ id: car.id, body: { status: "available" } })}>
                            Approve
                          </Button>
                        )}
                        {car.status !== "rejected" && (
                          <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive"
                            disabled={updateCar.isPending}
                            onClick={() => updateCar.mutate({ id: car.id, body: { status: "rejected" } })}>
                            Reject
                          </Button>
                        )}
                        {!car.isCertified && (
                          <Button size="sm" variant="ghost" className="h-7 text-xs"
                            onClick={() => updateCar.mutate({ id: car.id, body: { isCertified: true } })}>
                            <Shield className="w-3 h-3 mr-1" /> Certify
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive"
                          onClick={() => {
                            if (confirm(`Delete ${car.title}? This is permanent.`)) removeCar.mutate(car.id);
                          }}>
                          <Trash2 className="w-3.5 h-3.5" />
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
