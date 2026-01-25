"use client";

import { useDashboardStore } from "@/store/useDashboardStore";

export default function DashboardControls() {
  const widgets = useDashboardStore((s) => s.widgets);

  const exportConfig = () => {
    const blob = new Blob([JSON.stringify(widgets, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dashboard-config.json";
    a.click();
  };

  const importConfig = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const data = JSON.parse(reader.result as string);
      localStorage.setItem("widgets", JSON.stringify(data));
      location.reload();
    };
    reader.readAsText(file);
  };

  return (
    <div style={{ marginBottom: "12px" }}>
      <button onClick={exportConfig}>Export</button>
      <input type="file" accept=".json" onChange={importConfig} />
    </div>
  );
}
