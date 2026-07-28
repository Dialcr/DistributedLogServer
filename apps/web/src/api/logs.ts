import apiClient from "@/lib/axios";
import type {
  CreateLogEntryRequest,
  LogEntryResponse,
  PagedLogResponse,
  SearchLogsRequest,
  BulkInsertRequest,
  BulkInsertResponse,
} from "@/types/api";

export const logsApi = {
  search: async (params: SearchLogsRequest): Promise<PagedLogResponse> => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.set(key, String(value));
      }
    });
    const { data } = await apiClient.get<PagedLogResponse>(
      `/logs?${searchParams.toString()}`
    );
    return data;
  },

  getById: async (id: string): Promise<LogEntryResponse> => {
    const { data } = await apiClient.get<LogEntryResponse>(`/logs/${id}`);
    return data;
  },

  create: async (request: CreateLogEntryRequest): Promise<LogEntryResponse> => {
    const { data } = await apiClient.post<LogEntryResponse>("/logs", request);
    return data;
  },

  bulkInsert: async (request: BulkInsertRequest): Promise<BulkInsertResponse> => {
    const { data } = await apiClient.post<BulkInsertResponse>("/logs/bulk", request);
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/logs/${id}`);
  },

  generateRandom: async (count: number): Promise<BulkInsertResponse> => {
    const { data } = await apiClient.post<BulkInsertResponse>(
      `/logs/generator/random`,
      null,
      { params: { count } }
    );
    return data;
  },
};
