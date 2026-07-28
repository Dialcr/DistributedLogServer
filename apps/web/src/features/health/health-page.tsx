import { Heart, RefreshCw, CheckCircle, XCircle, Clock } from "lucide-react";
import { useHealthCheck } from "@/hooks/use-health";
import { StatCard } from "@/components/stat-card";
import { JsonViewer } from "@/components/json-viewer";
import { LoadingOverlay } from "@/components/loading-overlay";
import { ErrorAlert } from "@/components/error-alert";
import { formatDuration } from "@/lib/utils";

export function HealthPage() {
  const { data, isLoading, error, refetch, dataUpdatedAt, isFetching } = useHealthCheck();
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Health</h1><p className="text-sm text-zinc-500">System health status</p></div>
        <button onClick={() => void refetch()} disabled={isFetching} className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-300 disabled:opacity-50">
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />Refresh
        </button>
      </div>
      {isLoading ? <LoadingOverlay text="Checking health..." /> : error ? (
        <ErrorAlert message="Failed to reach the health endpoint. Make sure the API is running." onRetry={() => void refetch()} />
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard title="API Status" value={data.status} icon={data.status === "Healthy" ? <CheckCircle className="h-4 w-4 text-green-400" /> : <XCircle className="h-4 w-4 text-red-400" />} className={data.status === "Healthy" ? "border-green-900/30" : "border-red-900/30"} />
            <StatCard title="Total Duration" value={formatDuration(data.totalDuration)} icon={<Clock className="h-4 w-4" />} />
            <StatCard title="Last Refreshed" value={dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString() : "Never"} icon={<RefreshCw className="h-4 w-4" />} />
            <StatCard title="Health Checks" value={data.checks.length} description="registered checks" icon={<Heart className="h-4 w-4" />} />
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-4">
            <h2 className="text-sm font-semibold">Health Checks</h2>
            <div className="space-y-3">
              {data.checks.map((check) => (
                <div key={check.name} className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 p-4">
                  <div className="flex items-center gap-3">
                    {check.status === "Healthy" ? <CheckCircle className="h-4 w-4 text-green-400" /> : <XCircle className="h-4 w-4 text-red-400" />}
                    <div><p className="text-sm font-medium">{check.name}</p><p className="text-xs text-zinc-500">{check.status}</p></div>
                  </div>
                  <span className="text-xs text-zinc-500">{formatDuration(check.duration)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
            <h2 className="mb-3 text-sm font-semibold">Raw Response</h2>
            <JsonViewer data={data} />
          </div>
        </>
      ) : null}
    </div>
  );
}
