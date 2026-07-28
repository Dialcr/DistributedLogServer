import { useQuery } from "@tanstack/react-query";
import { healthApi } from "@/api";
import { useSettingsStore } from "@/stores/settings-store";

export function useHealthCheck() {
  const apiUrl = useSettingsStore((s) => s.apiUrl);
  const baseUrl = apiUrl || "";

  return useQuery({
    queryKey: ["health", baseUrl],
    queryFn: () => healthApi.check(baseUrl),
    refetchInterval: 10000,
    retry: 3,
  });
}
