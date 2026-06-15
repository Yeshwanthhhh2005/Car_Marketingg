import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, XCircle, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import { Topbar, EmptyState } from "@/components/admin/Topbar";
import { SidebarSearch } from "@/components/admin/Sidebar";
import { Pagination } from "@/components/admin/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/api";
import { Users as UsersIcon } from "lucide-react";

const ROLES = ["buyer", "seller", "admin", "inspector", "delivery"];
const ROLE_FILTERS = ["", ...ROLES];

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-users", page, search, roleFilter],
    queryFn: () => adminApi.users.list({ page, q: search, role: roleFilter, limit: 15 }),
  });

  const updateUser = useMutation({
    mutationFn: ({ id, body }: { id: number; body: any }) => adminApi.users.update(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      toast({ title: "User updated" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  return (
    <div>
      <Topbar
        title="Manage Users"
        description="Roles, verification, and per-user activity"
        onRefresh={() => refetch()}
        rightSlot={
          <div className="flex items-center gap-2">
            <SidebarSearch value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Name / email / phone…" />
            <select
              value={roleFilter}
              onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
              className="text-sm border rounded-lg px-2 py-2 bg-card capitalize"
            >
              {ROLE_FILTERS.map((r) => <option key={r} value={r}>{r || "All roles"}</option>)}
            </select>
          </div>
        }
      />

      {isLoading ? (
        <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : !data?.users.length ? (
        <EmptyState icon={UsersIcon} title="No users found" />
      ) : (
        <>
          <div className="bg-card border rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">User</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Phone</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Role</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Verified</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Joined</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.users.map((user) => (
                  <tr key={user.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {user.avatarUrl
                          ? <img src={user.avatarUrl} alt="" className="w-7 h-7 rounded-full object-cover" />
                          : <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs">{user.name.charAt(0)}</div>}
                        <div>
                          <div className="font-medium">{user.name}</div>
                          <div className="text-xs text-muted-foreground">{user.email ?? "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{user.phone ?? "—"}</td>
                    <td className="px-4 py-3">
                      <select
                        value={user.role}
                        onChange={(e) => updateUser.mutate({ id: user.id, body: { role: e.target.value } })}
                        className="text-xs border rounded-lg px-2 py-1 bg-background capitalize"
                      >
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      {user.isVerified
                        ? <button className="flex items-center gap-1 text-green-500 text-xs" onClick={() => updateUser.mutate({ id: user.id, body: { isVerified: false } })}><CheckCircle2 className="w-3 h-3" /> Verified</button>
                        : <button className="flex items-center gap-1 text-muted-foreground text-xs" onClick={() => updateUser.mutate({ id: user.id, body: { isVerified: true } })}><XCircle className="w-3 h-3" /> Verify</button>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN") : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/users/${user.id}`}>
                        <Button size="sm" variant="outline" className="h-7 text-xs">
                          View <ExternalLink className="w-3 h-3 ml-1" />
                        </Button>
                      </Link>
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
