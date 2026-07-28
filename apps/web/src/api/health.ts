import axios from "axios";
import type { HealthCheckResponse } from "@/types/api";

export const healthApi = {
  check: async (baseUrl: string): Promise<HealthCheckResponse> => {
    const { data } = await axios.get<HealthCheckResponse>(`${baseUrl}/health`);
    return data;
  },
};
