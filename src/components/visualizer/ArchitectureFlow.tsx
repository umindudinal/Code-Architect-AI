"use client";

import React, { useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Node,
  BackgroundVariant,
} from "@xyflow/react";
import { ArchNode, ArchEdge } from "@/types/analysis";
import { getLayoutedElements } from "@/lib/layoutUtils";
import CustomNode from "./CustomNode";
import { FileCode, Sparkles, X } from "lucide-react";

interface ArchitectureFlowProps {
  nodes: ArchNode[];
  edges: ArchEdge[];
}

const nodeTypes = {
  custom: CustomNode,
};

export default function ArchitectureFlow({ nodes, edges }: ArchitectureFlowProps) {
  const [selectedNode, setSelectedNode] = useState<ArchNode | null>(null);

  const { nodes: layoutedNodes, edges: layoutedEdges } = useMemo(
    () => getLayoutedElements(nodes, edges, "TB"),
    [nodes, edges]
  );

  const onNodeClick = (_: React.MouseEvent, node: Node) => {
    setSelectedNode(node.data as unknown as ArchNode);
  };

  return (
    <div className="relative h-[600px] w-full rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden">
      <ReactFlow
        nodes={layoutedNodes}
        edges={layoutedEdges}
        nodeTypes={nodeTypes}
        onNodeClick={onNodeClick}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.3}
        maxZoom={1.5}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="#334155"
        />
        <Controls className="!bg-slate-900 !border-slate-700 !text-white [&>button]:!bg-slate-800 [&>button]:!border-slate-700 [&>button]:!fill-slate-200" />
        <MiniMap
          nodeStrokeWidth={3}
          className="!bg-slate-900 !border-slate-800"
          maskColor="rgba(15, 23, 42, 0.7)"
        />
      </ReactFlow>

      {/* Node Details & Refactoring Drawer */}
      {selectedNode && (
        <div className="absolute right-4 top-4 z-10 w-80 rounded-xl border border-slate-700 bg-slate-900/95 p-4 shadow-2xl backdrop-blur-md">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
                {selectedNode.type} Component
              </span>
              <h4 className="text-base font-bold text-white mt-0.5">
                {selectedNode.label}
              </h4>
            </div>
            <button
              onClick={() => setSelectedNode(null)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-slate-950 px-2.5 py-1.5 text-xs font-mono text-slate-300 border border-slate-800">
            <FileCode className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{selectedNode.filePath}</span>
          </div>

          <div className="mt-3 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
              <Sparkles className="h-3.5 w-3.5" />
              AI Analysis & Refactoring Tip
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              {selectedNode.summary}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}