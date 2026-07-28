import { useState } from "react";
import { Send, Copy, Check } from "lucide-react";
import apiClient from "@/lib/axios";
import { JsonViewer } from "@/components/json-viewer";

interface ApiEndpoint { method: string; path: string; description: string; }

const endpoints: ApiEndpoint[] = [
  { method: "GET", path: "/logs", description: "Search logs with pagination" },
  { method: "GET", path: "/logs/{id}", description: "Get log by ID" },
  { method: "POST", path: "/logs", description: "Create a log entry" },
  { method: "POST", path: "/logs/bulk", description: "Bulk insert logs" },
  { method: "DELETE", path: "/logs/{id}", description: "Delete a log entry" },
  { method: "POST", path: "/logs/generator/random", description: "Generate random logs" },
  { method: "GET", path: "/statistics/errors-per-day", description: "Error counts per day" },
  { method: "GET", path: "/statistics/top-applications", description: "Top applications" },
  { method: "GET", path: "/statistics/errors-by-level", description: "Errors by level" },
  { method: "GET", path: "/statistics/top-machines", description: "Top machines" },
  { method: "GET", path: "/health", description: "Health check" },
];

const methodColors: Record<string, string> = {
  GET: "bg-green-950 text-green-400 border-green-900",
  POST: "bg-blue-950 text-blue-400 border-blue-900",
  DELETE: "bg-red-950 text-red-400 border-red-900",
};

const sampleBody = '{\n  "application": "TestApp",\n  "message": "Hello from API Explorer",\n  "level": "Information",\n  "env": "Development"\n}';

export function ApiExplorerPage() {
  const [selectedEndpoint, setSelectedEndpoint] = useState<ApiEndpoint>(endpoints[0]!);
  const [params, setParams] = useState("count=10&pageSize=25&page=1");
  const [body, setBody] = useState(sampleBody);
  const [idParam, setIdParam] = useState("");
  const [response, setResponse] = useState<{ status: number; time: number; data: unknown } | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSend = async () => {
    setLoading(true);
    const start = performance.now();
    try {
      let url = selectedEndpoint.path;
      if (url.includes("{id}")) url = url.replace("{id}", idParam || "test-id");
      const config = params ? { params: Object.fromEntries(new URLSearchParams(params)) } : {};
      let result;
      switch (selectedEndpoint.method) {
        case "GET": result = await apiClient.get(url, config); break;
        case "POST": result = await apiClient.post(url, body ? JSON.parse(body) : null, config); break;
        case "DELETE": result = await apiClient.delete(url, config); break;
        default: throw new Error(`Unsupported method: ${selectedEndpoint.method}`);
      }
      setResponse({ status: result.status, time: Math.round(performance.now() - start), data: result.data });
    } catch (err: unknown) {
      const axiosErr = err as { response?: { status: number; data: unknown }; message: string };
      setResponse({ status: axiosErr.response?.status ?? 0, time: Math.round(performance.now() - start), data: axiosErr.response?.data ?? { error: axiosErr.message } });
    } finally { setLoading(false); }
  };

  const handleCopyUrl = () => {
    let url = selectedEndpoint.path;
    if (url.includes("{id}")) url = url.replace("{id}", idParam || "test-id");
    if (params) url += `?${params}`;
    void navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const requiresBody = selectedEndpoint.method === "POST";
  const requiresId = selectedEndpoint.path.includes("{id}");

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">API Explorer</h1><p className="text-sm text-zinc-500">Test backend API endpoints directly</p></div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-2 lg:col-span-1">
          <h2 className="text-xs font-medium uppercase text-zinc-500">Endpoints</h2>
          <div className="space-y-1 rounded-xl border border-zinc-800 bg-zinc-900/50 p-2">
            {endpoints.map((ep) => (
              <button key={`${ep.method}-${ep.path}`} onClick={() => setSelectedEndpoint(ep)} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors ${selectedEndpoint.path === ep.path && selectedEndpoint.method === ep.method ? "bg-zinc-800 text-zinc-100" : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-300"}`}>
                <span className={`inline-flex w-14 shrink-0 items-center justify-center rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${methodColors[ep.method]}`}>{ep.method}</span>
                <span className="font-mono truncate">{ep.path}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-4">
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center justify-center rounded border px-2 py-0.5 font-mono text-xs font-bold ${methodColors[selectedEndpoint.method]}`}>{selectedEndpoint.method}</span>
              <code className="flex-1 text-sm text-zinc-300">{selectedEndpoint.path}</code>
              <button onClick={handleCopyUrl} className="text-zinc-500 hover:text-zinc-300">{copied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}</button>
            </div>
            <p className="text-xs text-zinc-500">{selectedEndpoint.description}</p>
            {requiresId && <div className="space-y-1"><label className="text-xs text-zinc-400">ID Parameter</label><input value={idParam} onChange={(e) => setIdParam(e.target.value)} placeholder="Enter log ID" className="h-9 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600" /></div>}
            <div className="space-y-1"><label className="text-xs text-zinc-400">Query Parameters</label><input value={params} onChange={(e) => setParams(e.target.value)} placeholder="key=value&key2=value2" className="h-9 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600" /></div>
            {requiresBody && <div className="space-y-1"><label className="text-xs text-zinc-400">Request Body (JSON)</label><textarea value={body} onChange={(e) => setBody(e.target.value)} rows={8} className="w-full rounded-lg border border-zinc-800 bg-zinc-900 p-3 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 scrollbar-thin" /></div>}
            <button onClick={handleSend} disabled={loading} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50">
              <Send className="h-4 w-4" />{loading ? "Sending..." : "Send Request"}
            </button>
          </div>
          {response && (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-zinc-400">Response</span>
                <span className={`inline-flex rounded-md px-2 py-0.5 text-xs font-bold ${response.status >= 200 && response.status < 300 ? "bg-green-950 text-green-400" : response.status >= 400 ? "bg-red-950 text-red-400" : "bg-yellow-950 text-yellow-400"}`}>{response.status}</span>
                <span className="text-xs text-zinc-500">{response.time}ms</span>
              </div>
              <JsonViewer data={response.data} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
