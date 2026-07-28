import { useState } from "react";
import { Zap, Play, RotateCcw } from "lucide-react";
import { useGenerateRandomLogs } from "@/hooks/use-logs";
import { StatCard } from "@/components/stat-card";
import toast from "react-hot-toast";

const presets = [10, 50, 100, 500, 1000, 5000];

export function GeneratorPage() {
  const [count, setCount] = useState(100);
  const generate = useGenerateRandomLogs();

  const handleGenerate = () => {
    generate.mutate(count, { onSuccess: (data) => { toast.success(`Generated ${data.insertedCount} log entries`); } });
  };

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Log Generator</h1><p className="text-sm text-zinc-500">Generate random test log entries for development</p></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Logs to Generate" value={count.toLocaleString()} icon={<Zap className="h-4 w-4" />} />
        {generate.data && <StatCard title="Last Generated" value={generate.data.insertedCount.toLocaleString()} description="logs inserted" icon={<RotateCcw className="h-4 w-4" />} className="border-green-900/30" />}
      </div>
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-6">
        <div className="space-y-3">
          <label className="text-sm font-medium text-zinc-300">Number of Log Entries</label>
          <div className="flex items-center gap-3">
            <input type="range" min={1} max={10000} step={1} value={count} onChange={(e) => setCount(Number(e.target.value))} className="flex-1 accent-blue-500" />
            <input type="number" min={1} max={10000} value={count} onChange={(e) => { const v = Number(e.target.value); if (v >= 1 && v <= 10000) setCount(v); }} className="h-9 w-24 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-center text-sm text-zinc-100 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600" />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-300">Quick Presets</label>
          <div className="flex flex-wrap gap-2">
            {presets.map((p) => <button key={p} onClick={() => setCount(p)} className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${count === p ? "border-blue-600 bg-blue-600/10 text-blue-400" : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300"}`}>{p.toLocaleString()}</button>)}
          </div>
        </div>
        <button onClick={handleGenerate} disabled={generate.isPending} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed">
          {generate.isPending ? <><RotateCcw className="h-4 w-4 animate-spin" />Generating...</> : <><Play className="h-4 w-4" />Generate {count.toLocaleString()} Logs</>}
        </button>
      </div>
    </div>
  );
}
