import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SettingsState {
  apiUrl: string;
  refreshInterval: number;
  theme: "dark" | "light";
  setApiUrl: (url: string) => void;
  setRefreshInterval: (interval: number) => void;
  setTheme: (theme: "dark" | "light") => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      apiUrl: "",
      refreshInterval: 5000,
      theme: "dark",
      setApiUrl: (url) => set({ apiUrl: url }),
      setRefreshInterval: (interval) => set({ refreshInterval: interval }),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: "dls-settings",
    }
  )
);
