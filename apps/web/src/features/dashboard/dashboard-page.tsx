import { useEffect, useState } from "react";
import {
  ScrollText,
  AlertTriangle,
  AlertCircle,
  Server,
  Monitor,
  RefreshCw,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useSearchLogs } from "@/hooks/use-logs";
import { useErrorsPerDay, useTopApplications } from "@/hooks/use-statistics";
import { StatCard } from "@/components/stat-card";
import { ChartCard } from "@/components/chart-card";
import { LogLevelBadge } from "@/components/log-level-badge";
import { LoadingOverlay } from "@/components/loading-overlay";
import { ErrorAlert } from "@/components/error-alert";
import { EmptyState } from "@/components/empty-state";
import { formatRelativeTime } from "@/lib/utils";

export function DashboardPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  const {
    data: searchData,
    isLoading: searchLoading,
    error: searchError,
    refetch: refetchSearch,
  } = useSearchLogs({
    page: 1,
    pageSize: 50,
    sortDescending: true,
  });

  const { data: errorsPerDay, isLoading: errorsLoading } = useErrorsPerDay();
  const { data: topApps } = useTopApplications(5);

  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshKey((k) => k + 1);
      void refetchSearch();
    }, 5000);
    return () => clearInterval(interval);
  }, [refetchSearch]);

  useEffect(() => {
    void refetchSearch();
  }, [refreshKey, refetchSearch]);

  const items = searchData?.items ?? [];
  const totalCount = searchData?.totalCount ?? 0;

  const errorsToday = items.filter(
    (l) => l.level === "Error" || l.level === "Critical"
  ).length;
  const warningsToday = items.filter((l) => l.level === "Warning").length;
  const uniqueApps = new Set(items.map((l) => l.application)).size;
  const uniqueMachines = new Set(items.map((l) => l.machine)).size;

  if (searchError) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <ErrorAlert
          message="Failed to connect to the API. Make sure the backend is running on localhost:5134."
          onRetry={() => void refetchSearch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-zinc-500">Overview of your log system</p>
        </div>
        <button
          onClick={() => setRefreshKey((k) => k + 1)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-300"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {searchLoading ? (
        <LoadingOverlay text="Loading dashboard..." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Logs"
              value={totalCount.toLocaleString()}
              icon={<ScrollText className="h-4 w-4" />}
            />
            <StatCard
              title="Errors"
              value={errorsToday.toLocaleString()}
              icon={<AlertTriangle className="h-4 w-4" />}
              className="border-red-900/30"
            />
            <StatCard
              title="Warnings"
              value={warningsToday.toLocaleString()}
              icon={<AlertCircle className="h-4 w-4" />}
              className="border-yellow-900/30"
            />
            <StatCard
              title="Applications"
              value={uniqueApps}
              description={`${uniqueMachines} machines`}
              icon={<Server className="h-4 w-4" />}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard
              title="Errors Over Time"
              description="Last 30 days"
            >
              {errorsLoading ? (
                <LoadingOverlay className="py-8" />
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={errorsPerDay ?? []}>
                    <defs>
                      <linearGradient id="errorGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis
                      dataKey="date"
                      stroke="#52525b"
                      fontSize={11}
                      tickFormatter={(v: string) => v.slice(5)}
                    />
                    <YAxis stroke="#52525b" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#18181b",
                        border: "1px solid #27272a",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#ef4444"
                      fill="url(#errorGradient)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            <ChartCard title="Top Applications">
              <div className="space-y-3">
                {(topApps ?? []).slice(0, 5).map((app) => (
                  <div
                    key={app.application}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <Monitor className="h-3.5 w-3.5 text-zinc-500" />
                      <span className="text-sm">{app.application}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-zinc-500">
                        {app.totalCount} total
                      </span>
                      {app.errorCount > 0 && (
                        <span className="text-xs text-red-400">
                          {app.errorCount} errors
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                {(!topApps || topApps.length === 0) && (
                  <EmptyState
                    title="No application data"
                    description="Generate some logs to see statistics"
                  />
                )}
              </div>
            </ChartCard>
          </div>

          <ChartCard title="Latest Logs" description="Most recent log entries">
            <div className="space-y-1">
              {items.slice(0, 10).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-zinc-800/50"
                >
                  <LogLevelBadge level={log.level} />
                  <span className="font-mono text-xs text-zinc-500">
                    {log.application}
                  </span>
                  <span className="flex-1 truncate text-zinc-300">
                    {log.message}
                  </span>
                  <span className="shrink-0 text-xs text-zinc-600">
                    {formatRelativeTime(log.timestamp)}
                  </span>
                </div>
              ))}
              {items.length === 0 && (
                <EmptyState
                  title="No logs yet"
                  description="Generate some logs to get started"
                />
              )}
            </div>
          </ChartCard>
        </>
      )}
    </div>
  );
}
