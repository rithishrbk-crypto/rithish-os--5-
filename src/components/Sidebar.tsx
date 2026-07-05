import { ElementType } from "react";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  FolderKanban,
  Wallet,
  CalendarCheck,
  BarChart3,
  StickyNote,
  Target,
  Settings as SettingsIcon,
  ChevronRight,
  LogOut,
  CalendarRange,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useProfile } from "../hooks/useProfile";

export const navItems: { key: string; label: string; icon: ElementType }[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "leads", label: "Lead CRM", icon: FolderKanban },
  { key: "clients", label: "Client CRM", icon: Users },
  { key: "portfolio", label: "Portfolio", icon: Briefcase },
  { key: "finance", label: "Finance", icon: Wallet },
  { key: "planner", label: "Daily Planner", icon: CalendarCheck },
  { key: "review", label: "Weekly Review", icon: CalendarRange },
  { key: "analytics", label: "Analytics", icon: BarChart3 },
  { key: "notes", label: "Quick Notes", icon: StickyNote },
  { key: "goals", label: "Goals", icon: Target },
  { key: "settings", label: "Settings", icon: SettingsIcon },
];

export function Sidebar({ active, onSelect }: { active: string; onSelect: (key: string) => void }) {
  const { signOut, user } = useAuth();
  const { profile } = useProfile();

  return (
    <aside className="w-64 shrink-0 border-r border-white/10 flex flex-col p-4">
      <div className="flex items-center gap-2 px-2 py-3 mb-2">
        <div
          className="w-6 h-6 rounded-md"
          style={{
            background: "linear-gradient(135deg, var(--accent), var(--accent-strong))",
            boxShadow: "0 0 14px -2px var(--accent)",
          }}
        />
        <span className="text-sm font-medium text-white">Rithish OS</span>
      </div>
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.key;
          return (
            <button
              key={item.key}
              onClick={() => onSelect(item.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] ${
                isActive ? "text-white" : "text-white/50 hover:text-white/80 hover:bg-white/[0.04]"
              }`}
              style={
                isActive
                  ? { background: "color-mix(in srgb, var(--accent) 16%, transparent)", boxShadow: "0 0 16px -6px var(--accent)" }
                  : undefined
              }
            >
              <Icon className="w-4 h-4" />
              <span className="flex-1 text-left">{item.label}</span>
              {isActive && <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          );
        })}
      </nav>
      <div className="border-t border-white/10 pt-3 px-2">
        <div className="flex items-center gap-2 mb-2">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="" className="w-6 h-6 rounded-full object-cover shrink-0" />
          ) : (
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-medium text-white shrink-0"
              style={{ background: "linear-gradient(135deg, var(--accent), var(--accent-strong))" }}
            >
              {(profile?.name || "R").charAt(0).toUpperCase()}
            </div>
          )}
          <p className="text-white/30 text-[11px] truncate">{user?.email}</p>
        </div>
        <button
          onClick={signOut}
          className="w-full flex items-center gap-2 text-white/40 hover:text-white/70 text-xs"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
