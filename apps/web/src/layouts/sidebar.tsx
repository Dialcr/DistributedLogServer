import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ScrollText,
  BarChart3,
  Zap,
  Heart,
  Settings,
  TestTube2,
  Database,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSidebarStore } from "@/stores/sidebar-store";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/logs", icon: ScrollText, label: "Log Explorer" },
  { to: "/statistics", icon: BarChart3, label: "Statistics" },
  { to: "/generator", icon: Zap, label: "Generate Logs" },
  { to: "/api-explorer", icon: TestTube2, label: "API Explorer" },
  { to: "/health", icon: Heart, label: "Health" },
  { to: "/settings", icon: Settings, label: "Settings" },
];

export function Sidebar() {
  const { collapsed, mobileOpen, toggleCollapsed, setMobileOpen } = useSidebarStore();

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-zinc-800 bg-[#0c0c0e] transition-all duration-300",
          collapsed ? "w-16" : "w-60",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-zinc-800 px-3">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-blue-500" />
              <span className="text-sm font-bold tracking-tight">DLS</span>
            </div>
          )}
          {collapsed && <Database className="mx-auto h-5 w-5 text-blue-500" />}
          <div className="hidden lg:flex items-center">
            <button
              onClick={toggleCollapsed}
              className="rounded-md p-1 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
            <button
              onClick={() => setMobileOpen(false)}
              className="rounded-md p-1 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 scrollbar-thin">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  "mx-2 mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-blue-600/10 text-blue-400"
                    : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-300",
                  collapsed && "justify-center px-0"
                )
              }
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-zinc-800 p-3">
          <div
            className={cn(
              "flex items-center gap-2 rounded-lg bg-zinc-900/50 px-3 py-2",
              collapsed && "justify-center px-0"
            )}
          >
            <div className="h-2 w-2 rounded-full bg-green-500" />
            {!collapsed && (
              <span className="text-xs text-zinc-500">API Connected</span>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
