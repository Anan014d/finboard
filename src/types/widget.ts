export type WidgetType = "card" | "table" | "chart";

export interface WidgetField {
  path: string;
  label: string;
  format: 'string' | 'number' | 'currency' | 'percent';
}

export interface Widget {
  id: string;
  title: string;
  description?: string;
  apiUrl: string;
  refreshInterval: number;
  type: WidgetType;
  chartStyle?: 'line' | 'candle';
  fields: string[] | WidgetField[];
  layout: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
}
