import { useEffect } from "react";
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
import { useSettingsStore } from "@/stores/settings-store";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function AppContent() {
  const theme = useSettingsStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.classList.toggle("light", theme === "light");
  }, [theme]);

  const isDark = theme === "dark";

  return (
    <>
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
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: isDark ? "#18181b" : "#ffffff",
            color: isDark ? "#fafafa" : "#09090b",
            border: isDark ? "1px solid #27272a" : "1px solid #e4e4e7",
            fontSize: "13px",
          },
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
