"use client";

import { useEffect, useState } from "react";
import WidgetFrame from "./WidgetFrame";
import { Widget } from "@/types/widget";
import { getValueByPath, formatValue } from "@/lib/jsonPath";
import {
  ComposedChart,
  Line,
  Area,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import styled from "styled-components";

const ControlBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 16px;
  margin-bottom: 12px;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 4px;
`;

const MiniBtn = styled.button<{ $active: boolean }>`
  background: ${({ $active }) => ($active ? "rgba(34, 197, 94, 0.15)" : "transparent")};
  border: 1px solid ${({ $active }) => ($active ? "#22c55e" : "#334155")};
  color: ${({ $active }) => ($active ? "#22c55e" : "#94a3b8")};
  padding: 3px 8px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: #22c55e;
  }
`;

export function ChartWidget({ widget, onEdit }: { widget: Widget, onEdit?: () => void }) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [interval, setIntervalState] = useState<'D' | 'W' | 'M'>('D');
  const [style, setStyle] = useState<'line' | 'area' | 'candle'>('candle');

  const fetchData = async (selectedInterval: string = interval) => {
    try {
      setLoading(true);
      setError(false);

      let url = widget.apiUrl;
      if (selectedInterval === 'D') url = url.replace(/interval=[^&]+/, 'interval=d1').replace(/resolution=[^&]+/, 'resolution=D');
      if (selectedInterval === 'W') url = url.replace(/interval=[^&]+/, 'interval=w1').replace(/resolution=[^&]+/, 'resolution=W');
      if (selectedInterval === 'M') url = url.replace(/interval=[^&]+/, 'interval=m1').replace(/resolution=[^&]+/, 'resolution=M');

      const res = await fetch(`/api/proxy?url=${encodeURIComponent(url)}`);
      if (!res.ok) throw new Error();
      const json = await res.json();

      let arr = Array.isArray(json) ? json : (json.data || json.history || Object.values(json).find(v => Array.isArray(v)));
      if (!Array.isArray(arr)) throw new Error();

      const chartData = arr.map((item, index) => {
        const point: any = { index };

        // Handle timestamps from common sources (CoinCap uses 'time')
        const timeValue = item.time || item.timestamp || item.date;
        if (timeValue) {
          const date = new Date(timeValue);
          if (selectedInterval === 'D') {
            point.label = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          } else if (selectedInterval === 'W') {
            point.label = date.toLocaleDateString([], { weekday: 'short' });
          } else {
            point.label = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
          }
        } else {
          point.label = String(index);
        }

        // 1. Map explicit selected fields
        widget.fields.forEach((f: any) => {
          const path = typeof f === "string" ? f : f.path;
          const val = getValueByPath(item, path);
          if (val !== undefined && !isNaN(Number(val))) point[path] = Number(val);
        });

        // 2. Intelligent OHLC Detection for Candle Chart
        // We look for common keys if the user hasn't explicitly mapped them correctly
        const findVal = (keys: string[]) => {
          for (const k of keys) {
            if (item[k] !== undefined) return Number(item[k]);
            // Check nested data (for coincap etc)
            if (item.data && item.data[k] !== undefined) return Number(item.data[k]);
          }
          return null;
        };

        const o = findVal(['open', 'openPrice', 'o', 'priceOpen']);
        const h = findVal(['high', 'highPrice', 'h', 'priceHigh']);
        const l = findVal(['low', 'lowPrice', 'l', 'priceLow']);
        const c = findVal(['close', 'closePrice', 'c', 'priceClose', 'price', 'priceUsd']);

        if (o !== null && h !== null && l !== null && c !== null) {
          // Recharts Bar expects [min, max] for a range bar
          point.body = [Math.min(o, c), Math.max(o, c)];
          point.wick = [l, h];
          point.color = c >= o ? "#22c55e" : "#ef4444";
        } else if (widget.fields.length >= 4) {
          const paths = widget.fields.map((f: any) => typeof f === 'string' ? f : f.path);
          const vals = paths.map(p => Number(point[p])).filter(v => !isNaN(v));
          if (vals.length >= 4) {
            point.body = [Math.min(vals[0], vals[3]), Math.max(vals[0], vals[3])];
            point.wick = [vals[2], vals[1]];
            point.color = vals[3] >= vals[0] ? "#22c55e" : "#ef4444";
          }
        }

        return point;
      });

      setData(chartData);
      setLastUpdated(new Date());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(interval);
    const sub = setInterval(() => fetchData(interval), widget.refreshInterval * 1000);
    return () => clearInterval(sub);
  }, [widget.apiUrl, widget.refreshInterval, JSON.stringify(widget.fields), interval]);

  const primaryField = widget.fields[0] ? (typeof widget.fields[0] === 'string' ? widget.fields[0] : widget.fields[0].path) : '';

  return (
    <WidgetFrame id={widget.id} title={widget.title} refreshInterval={widget.refreshInterval} onEdit={onEdit}>
      {!loading && !error && (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div style={{ padding: '0 16px', marginBottom: 12 }}>
            {widget.description && (
              <p style={{ fontSize: '11px', color: '#64748b', margin: '0 0 8px 0' }}>{widget.description}</p>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{
                fontSize: '10px',
                color: '#10b981',
                fontWeight: 700,
                background: 'rgba(16, 185, 129, 0.1)',
                padding: '2px 6px',
                borderRadius: '4px',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                Metric: {primaryField}
              </span>
              {lastUpdated && (
                <span style={{ fontSize: '10px', color: '#475569', fontWeight: 500 }}>
                  Live ⟳ {lastUpdated.toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>

          <ControlBar>
            <ButtonGroup>
              <MiniBtn $active={interval === 'D'} onClick={() => setIntervalState('D')}>1D</MiniBtn>
              <MiniBtn $active={interval === 'W'} onClick={() => setIntervalState('W')}>1W</MiniBtn>
              <MiniBtn $active={interval === 'M'} onClick={() => setIntervalState('M')}>1M</MiniBtn>
            </ButtonGroup>
            <ButtonGroup>
              <MiniBtn $active={style === 'line'} onClick={() => setStyle('line')}>LINE</MiniBtn>
              <MiniBtn $active={style === 'area'} onClick={() => setStyle('area')}>AREA</MiniBtn>
              <MiniBtn $active={style === 'candle'} onClick={() => setStyle('candle')}>CANDLE</MiniBtn>
            </ButtonGroup>
          </ControlBar>

          <div style={{ flex: 1, width: "100%", minHeight: "240px", padding: '0 10px' }}>
            {data.length === 0 ? (
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{ marginBottom: '12px', opacity: 0.5 }}>
                  <path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path>
                  <path d="M22 12A10 10 0 0 0 12 2v10z"></path>
                </svg>
                <p style={{ fontSize: '13px' }}>No numeric data found for "{primaryField}"</p>
                <p style={{ fontSize: '11px', marginTop: '4px' }}>Try selecting a different field or interval.</p>
              </div>
            ) : (
              <ResponsiveContainer>
                <ComposedChart data={data} barGap={0} barCategoryGap="15%" margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                  <XAxis
                    dataKey="label"
                    minTickGap={40}
                    tick={{ fill: '#64748b', fontSize: 10 }}
                    axisLine={{ stroke: '#1e293b' }}
                    tickLine={false}
                    label={{ value: 'Timeline', position: 'insideBottom', offset: -15, fill: '#475569', fontSize: 10, fontWeight: 600 }}
                  />
                  <YAxis
                    domain={['auto', 'auto']}
                    hide={style === 'candle'}
                    tick={{ fill: '#64748b', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    width={60}
                    tickFormatter={(val) => val > 1000 ? `${(val / 1000).toFixed(1)}k` : val}
                  />
                  <Tooltip
                    contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', fontSize: '12px' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length > 0 && payload[0]) {
                        const d = payload[0].payload;
                        return (
                          <div style={{ background: '#0f172a', border: '1px solid #1e293b', padding: '10px', borderRadius: '8px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)' }}>
                            <div style={{ color: '#94a3b8', fontSize: '10px', marginBottom: '6px', textTransform: 'uppercase', borderBottom: '1px solid #1e293b', paddingBottom: '4px' }}>
                              {d.label}
                            </div>
                            {style === 'candle' && d.body ? (
                              <>
                                <div style={{ color: d.color, fontWeight: 'bold', marginBottom: '4px', fontSize: '11px' }}>
                                  {d.color === '#22c55e' ? 'BULLISH ▲' : 'BEARISH ▼'}
                                </div>
                                <div style={{ fontSize: '11px', color: '#f1f5f9', lineHeight: '1.6' }}>
                                  <span style={{ color: '#64748b' }}>O:</span> {formatValue(d.body[0], 'currency')} | <span style={{ color: '#64748b' }}>C:</span> {formatValue(d.body[1], 'currency')}<br />
                                  <span style={{ color: '#64748b' }}>H:</span> {formatValue(d.wick[1], 'currency')} | <span style={{ color: '#64748b' }}>L:</span> {formatValue(d.wick[0], 'currency')}
                                </div>
                              </>
                            ) : (
                              payload.map((p: any, i: number) => (
                                <div key={i} style={{ color: p.color, fontWeight: 700, fontSize: '13px', display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                                  <span style={{ textTransform: 'capitalize' }}>{p.name || p.dataKey.split('.').pop()}:</span>
                                  <span>{formatValue(p.value, 'number')}</span>
                                </div>
                              ))
                            )}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />

                  {style === 'area' && (
                    <>
                      <defs>
                        <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <Area type="monotone" dataKey={primaryField} stroke="#22c55e" strokeWidth={2} fillOpacity={1} fill="url(#colorVal)" dot={false} />
                    </>
                  )}

                  {style === 'line' && widget.fields.map((f: any, i: number) => (
                    <Line
                      key={i}
                      type="monotone"
                      dataKey={typeof f === 'string' ? f : f.path}
                      stroke={['#22c55e', '#3b82f6', '#f59e0b', '#ec4899'][i % 4]}
                      strokeWidth={2}
                      dot={false}
                      animationDuration={500}
                    />
                  ))}

                  {style === 'candle' && (
                    <>
                      <Bar dataKey="wick" barSize={1}>
                        {data.map((entry, index) => (
                          <Cell key={`wick-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                      <Bar dataKey="body">
                        {data.map((entry, index) => (
                          <Cell key={`body-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </>
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      )}
      {loading && !data.length && <p style={{ padding: 20, color: '#94a3b8' }}>Analyzing data...</p>}
      {error && <p style={{ padding: 20, color: '#ef4444' }}>Data unavailable</p>}
    </WidgetFrame>
  );
}
