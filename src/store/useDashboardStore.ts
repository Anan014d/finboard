import { create } from "zustand";
import { Widget } from "@/types/widget";

interface DashboardState {
  widgets: Widget[];
  addWidget: (w: Widget) => void;
  removeWidget: (id: string) => void;
  updateLayout: (id: string, layout: Widget["layout"]) => void;
  setWidgets: (widgets: Widget[]) => void;
  convertWidgets: (type: "card" | "table" | "chart") => void;
  updateWidget: (id: string, updates: Partial<Widget>) => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  widgets: JSON.parse(
    typeof window !== "undefined"
      ? localStorage.getItem("widgets") || "[]"
      : "[]",
  ),

  setWidgets: (widgets) =>
    set(() => {
      localStorage.setItem("widgets", JSON.stringify(widgets));
      return { widgets };
    }),

  addWidget: (widget) =>
    set((state) => {
      const updated = [...state.widgets, widget];
      localStorage.setItem("widgets", JSON.stringify(updated));
      return { widgets: updated };
    }),

  removeWidget: (id) =>
    set((state) => {
      const updated = state.widgets.filter((w) => w.id !== id);
      localStorage.setItem("widgets", JSON.stringify(updated));
      return { widgets: updated };
    }),

  updateLayout: (id, layout) =>
    set((state) => {
      const updated = state.widgets.map((w) =>
        w.id === id ? { ...w, layout } : w,
      );
      localStorage.setItem("widgets", JSON.stringify(updated));
      return { widgets: updated };
    }),

  updateWidget: (id, updates) =>
    set((state) => {
      const updated = state.widgets.map((w) =>
        w.id === id ? { ...w, ...updates } : w,
      );
      localStorage.setItem("widgets", JSON.stringify(updated));
      return { widgets: updated };
    }),

  convertWidgets: (type) =>
    set((state) => {
      const updated = state.widgets.map((w) => ({
        ...w,
        type,
        layout: {
          ...w.layout,
          w: type === "card" ? 3 : 6,
          h: type === "card" ? 1.5 : 3,
        },
      }));
      localStorage.setItem("widgets", JSON.stringify(updated));
      return { widgets: updated };
    }),
}));
