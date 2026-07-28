import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { DashboardLayout } from "@/layouts/dashboard-layout";
import { DashboardPage } from "@/features/dashboard";
import { LogExplorerPage, LogDetailsPage } from "@/features/logs";
import { StatisticsPage } from "@/features/statistics";
import { GeneratorPage } from "@/features/generator";
import { ApiExplorerPage } from "@/features/api-explorer";
import { HealthPage } from "@/features/health";
import { SettingsPage } from "@/features/settings";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<DashboardLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="logs" element={<LogExplorerPage />} />
            <Route path="logs/:id" element={<LogDetailsPage />} />
            <Route path="statistics" element={<StatisticsPage />} />
            <Route path="generator" element={<GeneratorPage />} />
            <Route path="api-explorer" element={<ApiExplorerPage />} />
            <Route path="health" element={<HealthPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster position="bottom-right" toastOptions={{ style: { background: "#18181b", color: "#fafafa", border: "1px solid #27272a", fontSize: "13px" } }} />
    </QueryClientProvider>
  );
}
