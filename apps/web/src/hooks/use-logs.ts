import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { logsApi } from "@/api";
import type { SearchLogsRequest } from "@/types/api";

export const logKeys = {
  all: ["logs"] as const,
  lists: () => [...logKeys.all, "list"] as const,
  list: (params: SearchLogsRequest) => [...logKeys.lists(), params] as const,
  details: () => [...logKeys.all, "detail"] as const,
  detail: (id: string) => [...logKeys.details(), id] as const,
};

export function useSearchLogs(params: SearchLogsRequest) {
  return useQuery({
    queryKey: logKeys.list(params),
    queryFn: () => logsApi.search(params),
  });
}

export function useLogDetail(id: string) {
  return useQuery({
    queryKey: logKeys.detail(id),
    queryFn: () => logsApi.getById(id),
    enabled: !!id,
  });
}

export function useDeleteLog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => logsApi.delete(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: logKeys.all });
    },
  });
}

export function useGenerateRandomLogs() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (count: number) => logsApi.generateRandom(count),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: logKeys.all });
    },
  });
}
