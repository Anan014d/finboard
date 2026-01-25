import { create } from "zustand";

interface ThemeState {
  mode: "light" | "dark";
  toggle: () => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  mode:
    typeof window !== "undefined" && localStorage.getItem("theme") === "light"
      ? "light"
      : "dark",

  toggle: () =>
    set((state) => {
      const next = state.mode === "dark" ? "light" : "dark";
      localStorage.setItem("theme", next);
      return { mode: next };
    }),
}));
