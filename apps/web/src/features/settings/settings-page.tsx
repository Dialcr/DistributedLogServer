import { Settings, Globe, Timer, Palette } from "lucide-react";
import { useSettingsStore } from "@/stores/settings-store";
import toast from "react-hot-toast";

export function SettingsPage() {
  const { apiUrl, refreshInterval, theme, setApiUrl, setRefreshInterval, setTheme } = useSettingsStore();
  const handleSave = () => { toast.success("Settings saved"); };
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Settings</h1><p className="text-sm text-zinc-500">Configure application preferences</p></div>
      <div className="max-w-2xl space-y-6">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-4">
          <div className="flex items-center gap-2"><Globe className="h-4 w-4 text-zinc-400" /><h2 className="text-sm font-semibold">API Configuration</h2></div>
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">API Base URL (leave empty for same-origin proxy)</label>
            <input type="text" value={apiUrl} onChange={(e) => setApiUrl(e.target.value)} placeholder="http://localhost:5134" className="h-9 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600" />
            <p className="text-xs text-zinc-600">When empty, requests are proxied through Vite dev server to the backend.</p>
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-4">
          <div className="flex items-center gap-2"><Timer className="h-4 w-4 text-zinc-400" /><h2 className="text-sm font-semibold">Auto Refresh</h2></div>
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">Refresh Interval (milliseconds)</label>
            <input type="number" value={refreshInterval} onChange={(e) => setRefreshInterval(Number(e.target.value))} min={1000} step={1000} className="h-9 w-48 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-sm text-zinc-100 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600" />
          </div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-4">
          <div className="flex items-center gap-2"><Palette className="h-4 w-4 text-zinc-400" /><h2 className="text-sm font-semibold">Appearance</h2></div>
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">Theme</label>
            <div className="flex gap-2">
              <button onClick={() => setTheme("dark")} className={`rounded-lg border px-4 py-2 text-xs font-medium transition-colors ${theme === "dark" ? "border-blue-600 bg-blue-600/10 text-blue-400" : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:bg-zinc-800"}`}>Dark</button>
              <button onClick={() => setTheme("light")} className={`rounded-lg border px-4 py-2 text-xs font-medium transition-colors ${theme === "light" ? "border-blue-600 bg-blue-600/10 text-blue-400" : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:bg-zinc-800"}`}>Light</button>
            </div>
          </div>
        </div>
        <button onClick={handleSave} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700">
          <Settings className="h-4 w-4" />Save Settings
        </button>
      </div>
    </div>
  );
}
