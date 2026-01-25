"use client";

import { useEffect, useState } from "react";
import WidgetFrame from "./WidgetFrame";
import { Widget } from "@/types/widget";
import { getValueByPath, formatValue } from "@/lib/jsonPath";

export function CardWidget({ widget, onEdit }: { widget: Widget, onEdit?: () => void }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(false);
      // Use proxy endpoint
      const res = await fetch(`/api/proxy?url=${encodeURIComponent(widget.apiUrl)}`);
      if (!res.ok) throw new Error();
      const json = await res.json();

      setData(json);
      setLastUpdated(new Date());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, widget.refreshInterval * 1000);
    return () => clearInterval(interval);
  }, [widget.apiUrl, widget.refreshInterval]);

  return (
    <WidgetFrame
      id={widget.id}
      title={widget.title}
      refreshInterval={widget.refreshInterval}
      onRefresh={fetchData}
      onEdit={onEdit}
    >
      {loading && !data && (
        <div style={{ padding: "20px", textAlign: "center", color: "#64748b" }}>
          Loading...
        </div>
      )}

      {error && !data && (
        <div style={{ padding: "20px", textAlign: "center", color: "#ef4444" }}>
          Failed to load data
        </div>
      )}

      {data && (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          {widget.description && (
            <p style={{ fontSize: '12px', color: '#64748b', marginTop: -8, marginBottom: 12 }}>{widget.description}</p>
          )}

          <div style={{ flex: 1 }}>
            {widget.fields.length === 0 && (
              <p style={{ color: "#64748b", textAlign: "center", marginTop: "20px" }}>
                No fields selected
              </p>
            )}

            {widget.fields.length > 0 && Object.keys(data).length === 0 && (
              <p style={{ color: "#64748b", textAlign: "center", marginTop: "20px" }}>
                No data available
              </p>
            )}

            {Array.isArray(widget.fields) && widget.fields.map((f: any) => {
              const path = typeof f === 'string' ? f : f.path;
              const label = typeof f === 'string' ? f.split('.').pop() : f.label;
              const format = typeof f === 'string' ? 'string' : f.format;
              const val = getValueByPath(data, path);

              return (
                <div
                  key={path}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "16px 0",
                    borderBottom: "1px solid rgba(255, 255, 255, 0.05)"
                  }}
                >
                  <span style={{ color: "#64748b", fontSize: "14px", fontWeight: 500 }}>{label}</span>
                  <span style={{
                    color: "#f8fafc",
                    fontWeight: 700,
                    fontSize: "18px",
                    maxWidth: "75%",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    textAlign: 'right'
                  }}>
                    {formatValue(val, format, label)}
                  </span>
                </div>
              );
            })}
          </div>

          {lastUpdated && (
            <div style={{
              marginTop: "auto",
              paddingTop: "16px",
              textAlign: "center",
              fontSize: "12px",
              color: "#475569",
              fontWeight: 500
            }}>
              Last updated: {lastUpdated.toLocaleTimeString()}
            </div>
          )}
        </div>
      )}
    </WidgetFrame>
  );
}
