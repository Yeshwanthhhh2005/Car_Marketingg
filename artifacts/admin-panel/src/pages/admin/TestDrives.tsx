import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Route } from "lucide-react";
import { Topbar, EmptyState } from "@/components/admin/Topbar";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/api";

const STATUSES = ["", "pending", "confirmed", "completed", "cancelled"];

export default function TestDrivesPage() {
  const [statusFilter, setStatusFilter] = useState("");
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-test-drives", statusFilter],
    queryFn: () => adminApi.testDrives.list(statusFilter || undefined),
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: number; body: any }) => adminApi.testDrives.update(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-test-drives"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      toast({ title: "Test drive updated" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  return (
    <div>
      <Topbar
        title="Test Drives"
        description="Confirm bookings and reschedule pickups"
        onRefresh={() => refetch()}
        rightSlot={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-sm border rounded-lg px-2 py-2 bg-card capitalize"
          >
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ") || "All statuses"}</option>)}
          </select>
        }
      />

      {isLoading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : (data ?? []).length === 0 ? (
        <EmptyState icon={Route} title="No test drives" description="No bookings match this filter." />
      ) : (
        <div className="bg-card border rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Customer</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Car</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Slot</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Address</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {(data ?? []).map((td) => (
                <tr key={td.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <div className="font-medium">{td.userName ?? `User #${td.userId}`}</div>
                    <div className="text-xs text-muted-foreground">{td.userPhone ?? "—"}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="truncate max-w-[220px]">{td.car?.title ?? `Car #${td.carId}`}</div>
                    <div className="text-xs text-muted-foreground">{td.car?.city ?? ""}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div>{td.scheduledDate}</div>
                    <div className="text-xs text-muted-foreground">{td.scheduledTime}</div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs truncate max-w-[200px]">{td.address}</td>
                  <td className="px-4 py-3"><StatusBadge status={td.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5 flex-wrap">
                      {td.status === "pending" && (
                        <Button size="sm" className="h-7 text-xs" disabled={update.isPending}
                          onClick={() => update.mutate({ id: td.id, body: { status: "confirmed" } })}>
                          Confirm
                        </Button>
                      )}
                      {td.status === "confirmed" && (
                        <Button size="sm" className="h-7 text-xs" disabled={update.isPending}
                          onClick={() => update.mutate({ id: td.id, body: { status: "completed" } })}>
                          Mark Done
                        </Button>
                      )}
                      {!["completed", "cancelled"].includes(td.status) && (
                        <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive"
                          onClick={() => update.mutate({ id: td.id, body: { status: "cancelled" } })}>
                          Cancel
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
