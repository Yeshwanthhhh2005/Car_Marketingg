import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, X } from "lucide-react";
import { Topbar } from "@/components/admin/Topbar";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/api";

export default function SettingsPage() {
  const [editing, setEditing] = useState<Record<string, string>>({});
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: settings, isLoading, refetch } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: () => adminApi.settings.list(),
  });

  const update = useMutation({
    mutationFn: ({ key, value }: { key: string; value: string }) => adminApi.settings.update(key, value),
    onSuccess: (_, { key }) => {
      qc.invalidateQueries({ queryKey: ["admin-settings"] });
      setEditing((prev) => { const next = { ...prev }; delete next[key]; return next; });
      toast({ title: "Setting saved" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  return (
    <div>
      <Topbar
        title="Platform Settings"
        description="Knobs that control fees, thresholds, and feature gates"
        onRefresh={() => refetch()}
      />

      {isLoading ? (
        <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
      ) : (
        <div className="space-y-3">
          {(settings ?? []).map((setting) => (
            <div key={setting.key} className="bg-card border rounded-2xl p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-medium">{setting.label}</p>
                  <p className="text-sm text-muted-foreground">{setting.description}</p>
                  <p className="text-[10px] text-muted-foreground/60 font-mono mt-1">{setting.key}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {editing[setting.key] !== undefined ? (
                    <>
                      <Input
                        value={editing[setting.key]}
                        onChange={(e) => setEditing((p) => ({ ...p, [setting.key]: e.target.value }))}
                        className="h-8 text-sm w-32"
                        autoFocus
                      />
                      <Button size="sm" className="h-8 text-xs" disabled={update.isPending}
                        onClick={() => update.mutate({ key: setting.key, value: editing[setting.key] })}>
                        Save
                      </Button>
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0"
                        onClick={() => setEditing((p) => { const n = { ...p }; delete n[setting.key]; return n; })}>
                        <X className="w-3.5 h-3.5" />
                      </Button>
                    </>
                  ) : (
                    <>
                      <span className="text-sm font-medium text-primary font-mono">{setting.value}</span>
                      <Button size="sm" variant="outline" className="h-8 text-xs"
                        onClick={() => setEditing((p) => ({ ...p, [setting.key]: setting.value }))}>
                        <Pencil className="w-3 h-3 mr-1" /> Edit
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
