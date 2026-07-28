import { useState } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  useErrorsPerDay,
  useTopApplications,
  useErrorsByLevel,
  useTopMachines,
} from "@/hooks/use-statistics";
import { ChartCard } from "@/components/chart-card";
import { LoadingOverlay } from "@/components/loading-overlay";
import { ErrorAlert } from "@/components/error-alert";
import { DateRangePicker } from "@/components/date-range-picker";

const COLORS = ["#ef4444", "#f59e0b", "#3b82f6", "#10b981", "#8b5cf6", "#ec4899"];

export function StatisticsPage() {
  const [dateFrom, setDateFrom] = useState<string | undefined>();
  const [dateTo, setDateTo] = useState<string | undefined>();

  const {
    data: errorsPerDay,
    isLoading: errorsDayLoading,
    error: errorsDayError,
  } = useErrorsPerDay(dateFrom, dateTo);

  const {
    data: topApps,
    isLoading: topAppsLoading,
    error: topAppsError,
  } = useTopApplications(10);

  const {
    data: errorsByLevel,
    isLoading: errorsLevelLoading,
    error: errorsLevelError,
  } = useErrorsByLevel(dateFrom, dateTo);

  const {
    data: topMachines,
    isLoading: topMachinesLoading,
    error: topMachinesError,
  } = useTopMachines(10);

  const error = errorsDayError ?? topAppsError ?? errorsLevelError ?? topMachinesError;
  const loading = errorsDayLoading || topAppsLoading || errorsLevelLoading || topMachinesLoading;

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Statistics</h1>
        <ErrorAlert message="Failed to load statistics data." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Statistics</h1>
          <p className="text-sm text-zinc-500">Log analytics and insights</p>
        </div>
        <DateRangePicker
          from={dateFrom}
          to={dateTo}
          onChange={(f, t) => {
            setDateFrom(f);
            setDateTo(t);
          }}
        />
      </div>

      {loading ? (
        <LoadingOverlay text="Loading statistics..." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartCard
            title="Errors Per Day"
            description="Daily error count trend"
            className="lg:col-span-2"
          >
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={errorsPerDay ?? []}>
                <defs>
                  <linearGradient id="errorGrad" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#errorGrad)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Top Applications by Volume">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topApps ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis
                  dataKey="application"
                  stroke="#52525b"
                  fontSize={10}
                  angle={-45}
                  textAnchor="end"
                  height={80}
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
                <Bar dataKey="totalCount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="errorCount" fill="#ef4444" radius={[4, 4, 0, 0]} />
                <Legend />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Errors by Level">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={errorsByLevel ?? []}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="count"
                  nameKey="level"
                  label={({ level, count }: { level: string; count: number }) =>
                    `${level}: ${count}`
                  }
                >
                  {(errorsByLevel ?? []).map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#18181b",
                    border: "1px solid #27272a",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title="Top Machines"
            description="By total log volume"
            className="lg:col-span-2"
          >
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topMachines ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="machine" stroke="#52525b" fontSize={10} />
                <YAxis stroke="#52525b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#18181b",
                    border: "1px solid #27272a",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="totalLogs"
                  fill="#8b5cf6"
                  radius={[4, 4, 0, 0]}
                  name="Total Logs"
                />
                <Bar
                  dataKey="errorCount"
                  fill="#ef4444"
                  radius={[4, 4, 0, 0]}
                  name="Errors"
                />
                <Legend />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title="Top Machines Timeline"
            description="Log volume over time by machine"
            className="lg:col-span-2"
          >
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={topMachines ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="machine" stroke="#52525b" fontSize={10} />
                <YAxis stroke="#52525b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#18181b",
                    border: "1px solid #27272a",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="totalLogs"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ fill: "#10b981" }}
                  name="Total Logs"
                />
                <Line
                  type="monotone"
                  dataKey="errorCount"
                  stroke="#ef4444"
                  strokeWidth={2}
                  dot={{ fill: "#ef4444" }}
                  name="Errors"
                />
                <Legend />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}
    </div>
  );
}
