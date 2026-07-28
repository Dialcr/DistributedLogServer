import { useQuery } from "@tanstack/react-query";
import { statisticsApi } from "@/api";

export const statsKeys = {
  all: ["statistics"] as const,
  errorsPerDay: (from?: string, to?: string) =>
    [...statsKeys.all, "errorsPerDay", { from, to }] as const,
  topApplications: (limit: number) =>
    [...statsKeys.all, "topApplications", limit] as const,
  errorsByLevel: (from?: string, to?: string) =>
    [...statsKeys.all, "errorsByLevel", { from, to }] as const,
  topMachines: (limit: number) =>
    [...statsKeys.all, "topMachines", limit] as const,
};

export function useErrorsPerDay(from?: string, to?: string) {
  return useQuery({
    queryKey: statsKeys.errorsPerDay(from, to),
    queryFn: () => statisticsApi.getErrorsPerDay(from, to),
  });
}

export function useTopApplications(limit = 10) {
  return useQuery({
    queryKey: statsKeys.topApplications(limit),
    queryFn: () => statisticsApi.getTopApplications(limit),
  });
}

export function useErrorsByLevel(from?: string, to?: string) {
  return useQuery({
    queryKey: statsKeys.errorsByLevel(from, to),
    queryFn: () => statisticsApi.getErrorsByLevel(from, to),
  });
}

export function useTopMachines(limit = 10) {
  return useQuery({
    queryKey: statsKeys.topMachines(limit),
    queryFn: () => statisticsApi.getTopMachines(limit),
  });
}
