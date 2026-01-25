"use client";

import React from "react";
import dynamic from "next/dynamic";

const CardWidget = dynamic(() => import("../widgets/CardWidget").then(m => m.CardWidget), { ssr: false });
const TableWidget = dynamic(() => import("../widgets/TableWidget").then(m => m.TableWidget), { ssr: false });
const ChartWidget = dynamic(() => import("../widgets/ChartWidget").then(m => m.ChartWidget), { ssr: false });

interface Props {
  widget: any;
  onEdit?: () => void;
}

export default function WidgetRenderer({ widget, onEdit }: Props) {
  if (!widget) return null;

  if (widget.type === "card") {
    return <CardWidget widget={widget} onEdit={onEdit} />;
  }

  if (widget.type === "table") {
    return <TableWidget widget={widget} onEdit={onEdit} />;
  }

  if (widget.type === "chart") {
    return <ChartWidget widget={widget} onEdit={onEdit} />;
  }

  return null;
}
