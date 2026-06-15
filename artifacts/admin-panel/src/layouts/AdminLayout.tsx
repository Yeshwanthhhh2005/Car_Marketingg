import { useQuery } from "@tanstack/react-query";
import { Sidebar, MobileNav, type BadgeMap } from "@/components/admin/Sidebar";
import { adminApi } from "@/lib/api";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  // Stats power the sidebar badge counters. Re-fetched every 60s so the
  // dashboard stays alive without us having to wire mutations to invalidate.
  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => adminApi.stats(),
    refetchInterval: 60_000,
    staleTime: 30_000,
  });

  const badges: BadgeMap = {
    pendingApprovals: stats?.pendingApprovals,
    pendingInspections: stats?.pendingInspections,
    pendingSellListings: stats?.pendingSellListings,
    pendingFinancing: stats?.pendingFinancing,
    activeTestDrives: stats?.activeTestDrives,
    paymentsFailedToday: stats?.paymentsFailedToday,
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-6">
          <Sidebar badges={badges} />
          <div className="flex-1 min-w-0">
            <MobileNav badges={badges} />
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
