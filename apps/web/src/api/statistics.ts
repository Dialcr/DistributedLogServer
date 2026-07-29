import apiClient from "@/lib/axios";
import type {
  ErrorsPerDayResponse,
  TopApplicationResponse,
  ErrorsByLevelResponse,
  TopMachineResponse,
} from "@/types/api";

export const statisticsApi = {
  getErrorsPerDay: async (
    from?: string, 
    to?: string
  ): Promise<ErrorsPerDayResponse[]> => {
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const { data } = await apiClient.get<ErrorsPerDayResponse[]>(
      `/statistics/errors-per-day?${params.toString()}`
    );
    return data;
  },

  getTopApplications: async (
    limit = 10
  ): Promise<TopApplicationResponse[]> => {
    const { data } = await apiClient.get<TopApplicationResponse[]>(
      `/statistics/top-applications`,
      { params: { limit } }
    );
    return data;
  },

  getErrorsByLevel: async (
    from?: string,
    to?: string
  ): Promise<ErrorsByLevelResponse[]> => {
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const { data } = await apiClient.get<ErrorsByLevelResponse[]>(
      `/statistics/errors-by-level?${params.toString()}`
    );
    return data;
  },

  getTopMachines: async (
    limit = 10
  ): Promise<TopMachineResponse[]> => {
    const { data } = await apiClient.get<TopMachineResponse[]>(
      `/statistics/top-machines`,
      { params: { limit } }
    );
    return data;
  },
};
