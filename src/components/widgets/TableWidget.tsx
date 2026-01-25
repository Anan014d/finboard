"use client";

import { useEffect, useState } from "react";
import WidgetFrame from "./WidgetFrame";
import { Widget } from "@/types/widget";
import { getValueByPath, formatValue } from "@/lib/jsonPath";

export function TableWidget({ widget, onEdit }: { widget: Widget, onEdit?: () => void }) {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [search, setSearch] = useState("");
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(false);
      const res = await fetch(`/api/proxy?url=${encodeURIComponent(widget.apiUrl)}`);
      if (!res.ok) throw new Error();
      const json = await res.json();

      let dataArray = Array.isArray(json) ? json : Object.values(json).find(v => Array.isArray(v));
      if (!dataArray && json.data && Array.isArray(json.data)) dataArray = json.data;

      if (!Array.isArray(dataArray)) throw new Error();

      setRows(dataArray);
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

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const filteredRows = rows
    .filter((row) => {
      if (!search) return true;
      return widget.fields.some((f: any) => {
        const path = typeof f === 'string' ? f : f.path;
        return String(getValueByPath(row, path))
          .toLowerCase()
          .includes(search.toLowerCase());
      });
    })
    .sort((a, b) => {
      if (!sortConfig) return 0;
      const aVal = getValueByPath(a, sortConfig.key);
      const bVal = getValueByPath(b, sortConfig.key);

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return sortConfig.direction === 'asc'
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });

  return (
    <WidgetFrame
      id={widget.id}
      title={widget.title}
      refreshInterval={widget.refreshInterval}
      onRefresh={fetchData}
      onEdit={onEdit}
    >
      {loading && !rows.length && <p style={{ padding: 20 }}>Loading...</p>}
      {error && !rows.length && <p style={{ padding: 20, color: '#ef4444' }}>Failed to load data</p>}

      {!loading && !error && (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '0 8px' }}>
          {widget.description && (
            <p style={{ fontSize: '12px', color: '#64748b', marginTop: -8, marginBottom: 16 }}>{widget.description}</p>
          )}

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <input
              type="text"
              placeholder="Search table..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                background: '#1e293b',
                border: '1px solid #334155',
                padding: '10px 16px',
                borderRadius: '8px',
                color: '#f8fafc',
                fontSize: '14px',
                width: '320px',
                outline: 'none',
                boxShadow: '0 1px 2px rgba(0,0,0,0.2)'
              }}
            />
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500 }}>
              {filteredRows.length} of {rows.length} items
            </span>
          </div>

          <div style={{ flex: 1, overflow: 'auto' }}>
            {widget.fields.length === 0 ? (
              <p style={{ color: '#64748b', textAlign: 'center', padding: '40px' }}>No columns selected</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {widget.fields.map((f: any) => {
                      const path = typeof f === 'string' ? f : f.path;
                      const label = typeof f === 'string' ? f.split('.').pop() : f.label;

                      return (
                        <th
                          key={path}
                          onClick={() => handleSort(path)}
                          style={{
                            textAlign: "left",
                            padding: "12px 16px",
                            background: "rgba(255,255,255,0.02)",
                            borderBottom: "2px solid #1e293b",
                            color: "#94a3b8",
                            fontSize: "12px",
                            fontWeight: 700,
                            letterSpacing: '0.05em',
                            textTransform: 'uppercase',
                            cursor: "pointer",
                            userSelect: "none",
                            whiteSpace: 'nowrap'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {label}
                            {sortConfig && sortConfig.key === path ? (
                              <span style={{ color: '#10b981' }}>{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                            ) : (
                              <span style={{ color: '#334155' }}>⇅</span>
                            )}
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>

                <tbody>
                  {filteredRows.map((row, idx) => (
                    <tr
                      key={idx}
                      style={{
                        borderBottom: '1px solid rgba(255,255,255,0.03)',
                        transition: 'background 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(16, 185, 129, 0.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      {widget.fields.map((f: any) => {
                        const path = typeof f === 'string' ? f : f.path;
                        const label = typeof f === 'string' ? f.split('.').pop() : f.label;
                        const format = typeof f === 'string' ? 'string' : f.format;
                        const val = getValueByPath(row, path);

                        return (
                          <td key={path} style={{ padding: "14px 16px", fontSize: "14px", color: "#f1f5f9", fontWeight: 500 }}>
                            {formatValue(val, format, label)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {filteredRows.length === 0 && !loading && !error && widget.fields.length > 0 && (
              <div style={{ padding: '40px', textAlign: 'center', color: '#64748b', fontSize: '14px' }}>
                No records found.
              </div>
            )}
          </div>

          {lastUpdated && (
            <div style={{
              marginTop: "auto",
              padding: "16px 0",
              textAlign: "center",
              fontSize: "12px",
              color: "#475569",
              borderTop: '1px solid rgba(255,255,255,0.03)'
            }}>
              Last updated: {lastUpdated.toLocaleTimeString()}
            </div>
          )}
        </div>
      )}
    </WidgetFrame>
  );
}
