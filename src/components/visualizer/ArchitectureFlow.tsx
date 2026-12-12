"use client";

import React, { useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Node,
  BackgroundVariant,
  Panel,
  ReactFlowProvider,
} from "@xyflow/react";
import { toPng } from "html-to-image";
import { ArchNode, ArchEdge } from "@/types/analysis";
import { getLayoutedElements } from "@/lib/layoutUtils";
import CustomNode from "./CustomNode";
import { FileCode, X, Download, Loader2, GitCommit } from "lucide-react";

interface ArchitectureFlowProps {
  nodes: ArchNode[];
  edges: ArchEdge[];
  repoName?: string;
}

const nodeTypes = {
  custom: CustomNode,
};

function FlowCanvas({ nodes, edges, repoName }: ArchitectureFlowProps) {
  const [selectedNode, setSelectedNode] = useState<ArchNode | null>(null);
  const [exporting, setExporting] = useState(false);

  const { nodes: layoutedNodes, edges: layoutedEdges } = useMemo(
    () => getLayoutedElements(nodes, edges, "TB"),
    [nodes, edges]
  );

  const onNodeClick = (_: React.MouseEvent, node: Node) => {
    setSelectedNode(node.data as unknown as ArchNode);
  };

  const handleDownloadPng = async () => {
    const viewportElement = document.querySelector(
      ".react-flow__viewport"
    ) as HTMLElement | null;

    if (!viewportElement || layoutedNodes.length === 0) return;

    setExporting(true);
    try {
      const NODE_W = 250;
      const NODE_H = 120;
      const padding = 80;

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      layoutedNodes.forEach((node) => {
        if (node.position.x < minX) minX = node.position.x;
        if (node.position.y < minY) minY = node.position.y;
        if (node.position.x + NODE_W > maxX) maxX = node.position.x + NODE_W;
        if (node.position.y + NODE_H > maxY) maxY = node.position.y + NODE_H;
      });

      const imageWidth = Math.ceil(maxX - minX + padding * 2);
      const imageHeight = Math.ceil(maxY - minY + padding * 2);

      const translateX = -minX + padding;
      const translateY = -minY + padding;

      const dataUrl = await toPng(viewportElement, {
        backgroundColor: "#09090b",
        width: imageWidth,
        height: imageHeight,
        pixelRatio: 2,
        style: {
          width: `${imageWidth}px`,
          height: `${imageHeight}px`,
          transformOrigin: "0 0",
          transform: `translate(${translateX}px, ${translateY}px) scale(1)`,
        },
      });

      const fileName = repoName
        ? `${repoName.replace("/", "-")}-architecture.png`
        : "architecture-diagram.png";

      const link = document.createElement("a");
      link.download = fileName;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to export PNG:", err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="relative h-150 w-full overflow-hidden rounded-xl border border-zinc-800 bg-[#0B0B0D]">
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
          color="#27272a"
        />
        <Controls />
        <MiniMap
          nodeStrokeWidth={2}
          nodeColor="#27272a"
          maskColor="rgba(9, 9, 11, 0.75)"
        />

        {/* Export PNG Action */}
        <Panel position="top-left">
          <button
            onClick={handleDownloadPng}
            disabled={exporting}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-800 bg-[#111113]/95 px-3 text-xs font-medium text-zinc-200 shadow-sm backdrop-blur-md transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-white disabled:opacity-50"
          >
            {exporting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-zinc-400" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5 text-zinc-400" />
                Export PNG
              </>
            )}
          </button>
        </Panel>
      </ReactFlow>

      {/* Node Inspector Drawer */}
      {selectedNode && (
        <div className="absolute right-3 top-3 z-10 w-80 rounded-lg border border-zinc-800 bg-[#111113]/95 p-4 shadow-2xl backdrop-blur-md">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-400">
                {selectedNode.type} component
              </span>
              <h4 className="mt-0.5 truncate text-sm font-semibold text-zinc-100">
                {selectedNode.label}
              </h4>
            </div>
            <button
              onClick={() => setSelectedNode(null)}
              className="rounded p-1 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-md border border-zinc-800/90 bg-[#09090B] px-2.5 py-1.5 font-mono text-[11px] text-zinc-300">
            <FileCode className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
            <span className="truncate">{selectedNode.filePath}</span>
          </div>

          <div className="mt-3.5 space-y-1.5 border-t border-zinc-800/80 pt-3">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-400">
              <GitCommit className="h-3.5 w-3.5 text-zinc-500" />
              Notes &amp; Refactoring
            </div>
            <p className="text-xs leading-relaxed text-zinc-300">
              {selectedNode.summary}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ArchitectureFlow(props: ArchitectureFlowProps) {
  return (
    <ReactFlowProvider>
      <FlowCanvas {...props} />
    </ReactFlowProvider>
  );
}
