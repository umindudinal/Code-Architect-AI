"use client";

import React from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";
import { Layout, Server, Database, Cpu } from "lucide-react";
import { ArchNode } from "@/types/analysis";

const TYPE_STYLES = {
  frontend: {
    border: "border-sky-500/70",
    bg: "bg-sky-950/80",
    badge: "bg-sky-500/20 text-sky-300",
    icon: Layout,
  },
  api: {
    border: "border-emerald-500/70",
    bg: "bg-emerald-950/80",
    badge: "bg-emerald-500/20 text-emerald-300",
    icon: Server,
  },
  service: {
    border: "border-amber-500/70",
    bg: "bg-amber-950/80",
    badge: "bg-amber-500/20 text-amber-300",
    icon: Cpu,
  },
  database: {
    border: "border-purple-500/70",
    bg: "bg-purple-950/80",
    badge: "bg-purple-500/20 text-purple-300",
    icon: Database,
  },
};

export default function CustomNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as ArchNode;
  const style = TYPE_STYLES[nodeData.type] || TYPE_STYLES.service;
  const Icon = style.icon;

  return (
    <div
      className={`w-[240px] rounded-xl border-2 px-3.5 py-2.5 shadow-lg backdrop-blur-md transition-all ${
        style.border
      } ${style.bg} ${
        selected ? "ring-2 ring-white scale-105" : "hover:brightness-110"
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2.5 !w-2.5 !bg-slate-300"
      />

      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span
          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${style.badge}`}
        >
          <Icon className="h-3 w-3" />
          {nodeData.type}
        </span>
      </div>

      <div className="text-sm font-semibold text-white truncate">
        {nodeData.label}
      </div>

      <div className="mt-1 text-[11px] font-mono text-slate-400 truncate">
        {nodeData.filePath}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !bg-slate-300"
      />
    </div>
  );
}