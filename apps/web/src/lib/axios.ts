import axios from "axios";
import toast from "react-hot-toast";
import type { ProblemDetails } from "@/types/api";

const apiClient = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});

apiClient.interceptors.request.use((config) => {
  const correlationId = crypto.randomUUID().replace(/-/g, "");
  config.headers.set("X-Correlation-Id", correlationId);
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error)) {
      const data = error.response?.data as ProblemDetails | undefined;
      const message = data?.detail ?? data?.title ?? error.message;
      const status = error.response?.status;

      if (status && status >= 500) {
        toast.error(`Server error: ${message}`);
      } else if (status === 404) {
        toast.error("Resource not found");
      } else if (status && status >= 400) {
        toast.error(message);
      } else if (error.code === "ECONNABORTED") {
        toast.error("Request timed out");
      } else {
        toast.error("Network error. Check if the API is running.");
      }
    }
    return Promise.reject(error);
  },
);

export default apiClient;
