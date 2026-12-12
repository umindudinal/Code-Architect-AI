"use client";

import React from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";
import { Layout, Server, Database, Cpu } from "lucide-react";
import { ArchNode } from "@/types/analysis";

const TYPE_STYLES = {
  frontend: {
    dot: "bg-sky-400",
    label: "text-sky-400",
    icon: Layout,
  },
  api: {
    dot: "bg-emerald-400",
    label: "text-emerald-400",
    icon: Server,
  },
  service: {
    dot: "bg-amber-400",
    label: "text-amber-400",
    icon: Cpu,
  },
  database: {
    dot: "bg-violet-400",
    label: "text-violet-400",
    icon: Database,
  },
};

export default function CustomNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as ArchNode;
  const style = TYPE_STYLES[nodeData.type] || TYPE_STYLES.service;
  const Icon = style.icon;

  return (
    <div
      className={`w-60 rounded-lg border bg-[#111113] px-3.5 py-2.5 shadow-lg transition-all ${
        selected
          ? "border-zinc-300 ring-1 ring-zinc-300/30"
          : "border-zinc-800 hover:border-zinc-700"
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="h-2! w-2! border! border-zinc-900! bg-zinc-500!"
      />

      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-400">
          <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
          {nodeData.type}
        </span>
        <Icon className={`h-3 w-3 opacity-75 ${style.label}`} />
      </div>

      <div className="truncate text-[13px] font-medium text-zinc-100">
        {nodeData.label}
      </div>

      <div className="mt-1 truncate font-mono text-[11px] text-zinc-500">
        {nodeData.filePath}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="h-2! w-2! border! border-zinc-900! bg-zinc-500!"
      />
    </div>
  );
}
