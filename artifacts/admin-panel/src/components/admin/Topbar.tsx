import { useState } from "react";
import { LogOut, RefreshCw, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TopbarProps {
  title: string;
  description?: string;
  user?: { name: string; role: string };
  onRefresh?: () => void;
  onLogout?: () => void;
  rightSlot?: React.ReactNode;
}

export function Topbar({ title, description, user, onRefresh, onLogout, rightSlot }: TopbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex items-start justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {description && <p className="text-sm text-muted-foreground mt-0.5">{description}</p>}
      </div>
      <div className="flex items-center gap-3 flex-shrink-0">
        {rightSlot}
        {onRefresh && (
          <Button variant="outline" size="sm" onClick={onRefresh} title="Refresh">
            <RefreshCw className="w-4 h-4" />
          </Button>
        )}
        {user && (
          <div className="relative">
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-2 px-3 py-1.5 text-sm border rounded-lg bg-card hover:bg-muted"
            >
              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-medium">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:inline font-medium">{user.name}</span>
              <span className="hidden sm:inline text-xs text-muted-foreground capitalize">· {user.role}</span>
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-card border rounded-xl shadow-lg overflow-hidden z-10">
                <div className="px-3 py-2 border-b">
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
                </div>
                <button
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted text-left"
                  onClick={onLogout}
                >
                  <LogOut className="w-4 h-4" /> Sign out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon = UserIcon, title, description }: { icon?: React.ComponentType<{ className?: string }>; title: string; description?: string }) {
  return (
    <div className="text-center py-16 bg-card border rounded-2xl">
      <Icon className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
      <p className="font-semibold">{title}</p>
      {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
    </div>
  );
}
