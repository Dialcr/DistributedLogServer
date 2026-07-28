import { Menu, Bell } from "lucide-react";
import { useSidebarStore } from "@/stores/sidebar-store";
import { Breadcrumbs } from "./breadcrumbs";

export function Topbar() {
  const { setMobileOpen } = useSidebarStore();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-zinc-800 bg-zinc-950/80 px-4 backdrop-blur-sm">
      <button
        onClick={() => setMobileOpen(true)}
        className="rounded-md p-1.5 text-zinc-400 hover:text-zinc-300 hover:bg-zinc-800 lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>
      <Breadcrumbs />
      <div className="flex-1" />
      <div className="flex items-center gap-2">
        <button className="relative rounded-md p-1.5 text-zinc-400 hover:text-zinc-300 hover:bg-zinc-800">
          <Bell className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
