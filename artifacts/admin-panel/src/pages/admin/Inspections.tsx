import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Shield, Plus } from "lucide-react";
import { Topbar, EmptyState } from "@/components/admin/Topbar";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { StatCard } from "@/components/admin/StatCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/api";

const STATUSES = ["", "scheduled", "in_progress", "completed", "cancelled"];

export default function InspectionsPage() {
  const [statusFilter, setStatusFilter] = useState("");
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-inspections", statusFilter],
    queryFn: () => adminApi.inspections.list(statusFilter || undefined),
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: number; body: any }) => adminApi.inspections.update(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-inspections"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
      toast({ title: "Inspection updated" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const create = useMutation({
    mutationFn: (body: { carId: number; scheduledDate: string; address: string }) => adminApi.inspections.create(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-inspections"] });
      toast({ title: "Inspection scheduled" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const list = data ?? [];
  const byStatus = (s: string) => list.filter((i: any) => i.status === s).length;

  return (
    <div>
      <Topbar
        title="Inspections"
        description="Assign inspectors and track scheduled, in-progress, and completed inspections"
        onRefresh={() => refetch()}
        rightSlot={
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border rounded-lg px-2 py-2 bg-card capitalize"
            >
              {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ") || "All statuses"}</option>)}
            </select>
            <Button size="sm" onClick={() => {
              const carId = Number(prompt("Car ID?") ?? 0);
              const scheduledDate = prompt("Scheduled date (YYYY-MM-DD)?") ?? "";
              const address = prompt("Address?") ?? "";
              if (carId && scheduledDate && address) create.mutate({ carId, scheduledDate, address });
            }}>
              <Plus className="w-4 h-4 mr-1" /> Schedule
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard icon={Shield} tone="orange" label="Scheduled" value={byStatus("scheduled")} loading={isLoading} />
        <StatCard icon={Shield} tone="blue"   label="In Progress" value={byStatus("in_progress")} loading={isLoading} />
        <StatCard icon={Shield} tone="green"  label="Completed" value={byStatus("completed")} loading={isLoading} />
      </div>

      {isLoading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : list.length === 0 ? (
        <EmptyState icon={Shield} title="No inspections" description="No inspections match this filter." />
      ) : (
        <div className="bg-card border rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Car</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Date</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Address</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Score</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {list.map((insp: any) => (
                <tr key={insp.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <div className="font-medium">{insp.car?.title ?? `Car #${insp.carId}`}</div>
                    <div className="text-xs text-muted-foreground">{insp.car?.city}</div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{insp.scheduledDate}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs truncate max-w-[200px]">{insp.address}</td>
                  <td className="px-4 py-3"><StatusBadge status={insp.status} /></td>
                  <td className="px-4 py-3">{insp.overallScore ? `${insp.overallScore}/100` : "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {insp.status === "scheduled" && (
                        <Button size="sm" variant="outline" className="h-7 text-xs" disabled={update.isPending}
                          onClick={() => update.mutate({ id: insp.id, body: { status: "in_progress" } })}>
                          Start
                        </Button>
                      )}
                      {insp.status === "in_progress" && (
                        <Button size="sm" className="h-7 text-xs" disabled={update.isPending}
                          onClick={() => update.mutate({ id: insp.id, body: { status: "completed" } })}>
                          Complete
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
