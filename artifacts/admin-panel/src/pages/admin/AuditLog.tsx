import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList } from "lucide-react";
import { Topbar, EmptyState } from "@/components/admin/Topbar";
import { Pagination } from "@/components/admin/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { adminApi, type AuditLogRow } from "@/lib/api";

const ACTIONS = ["", "update_car", "update_user", "update_test_drive", "refund_payment", "reset_kyc", "update_financing", "update_setting"];
const RESOURCES = ["", "car", "user", "test_drive", "payment", "kyc_profile", "financing_application", "platform_setting"];

export default function AuditLogPage() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState("");
  const [resource, setResource] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-audit", page, action, resource],
    queryFn: () => adminApi.audit.list({ page, action, resource, limit: 30 }),
  });

  return (
    <div>
      <Topbar
        title="Audit Log"
        description="Every privileged change. Tamper-evident, with before/after snapshots."
        onRefresh={() => refetch()}
        rightSlot={
          <div className="flex items-center gap-2">
            <select value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }}
              className="text-sm border rounded-lg px-2 py-2 bg-card capitalize">
              {ACTIONS.map((a) => <option key={a} value={a}>{a.replace(/_/g, " ") || "All actions"}</option>)}
            </select>
            <select value={resource} onChange={(e) => { setResource(e.target.value); setPage(1); }}
              className="text-sm border rounded-lg px-2 py-2 bg-card capitalize">
              {RESOURCES.map((r) => <option key={r} value={r}>{r.replace(/_/g, " ") || "All resources"}</option>)}
            </select>
          </div>
        }
      />

      {isLoading ? (
        <div className="space-y-2">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-14 rounded-xl" />)}</div>
      ) : !data?.logs.length ? (
        <EmptyState icon={ClipboardList} title="No audit entries" description="Admin actions will show up here once they happen." />
      ) : (
        <>
          <div className="bg-card border rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Time</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Admin</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Action</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Resource</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.logs.map((log) => (
                  <Row key={log.id} log={log} isOpen={expanded === log.id} onToggle={() => setExpanded((cur) => (cur === log.id ? null : log.id))} />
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

function Row({ log, isOpen, onToggle }: { log: AuditLogRow; isOpen: boolean; onToggle: () => void }) {
  return (
    <>
      <tr className="hover:bg-muted/30">
        <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{new Date(log.createdAt).toLocaleString("en-IN")}</td>
        <td className="px-4 py-3">{log.adminName ?? `#${log.adminId}`}</td>
        <td className="px-4 py-3 capitalize text-xs">{log.action.replace(/_/g, " ")}</td>
        <td className="px-4 py-3 text-xs text-muted-foreground">
          <span className="capitalize">{log.resource.replace(/_/g, " ")}</span>
          {log.resourceId && <span className="ml-1 font-mono">#{log.resourceId}</span>}
        </td>
        <td className="px-4 py-3 text-right">
          <button className="text-xs text-primary hover:underline" onClick={onToggle}>
            {isOpen ? "Hide" : "Diff"}
          </button>
        </td>
      </tr>
      {isOpen && (
        <tr>
          <td colSpan={5} className="bg-muted/20 px-4 py-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[10px] font-semibold text-muted-foreground uppercase mb-1">Before</p>
                <pre className="text-[10px] bg-card p-2 rounded border overflow-x-auto max-h-40">{JSON.stringify(log.before, null, 2)}</pre>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-muted-foreground uppercase mb-1">After</p>
                <pre className="text-[10px] bg-card p-2 rounded border overflow-x-auto max-h-40">{JSON.stringify(log.after, null, 2)}</pre>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
