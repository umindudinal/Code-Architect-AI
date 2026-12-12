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
  useReactFlow,
  ReactFlowProvider,
  getNodesBounds,
  getViewportForBounds,
} from "@xyflow/react";
import { toPng } from "html-to-image";
import { ArchNode, ArchEdge } from "@/types/analysis";
import { getLayoutedElements } from "@/lib/layoutUtils";
import CustomNode from "./CustomNode";
import { FileCode, Sparkles, X, Download, Loader2 } from "lucide-react";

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
  const { getNodes } = useReactFlow();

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
      // සියලුම nodes වල exact coordinates වලින් bounding box එක ගණනය කිරීම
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

      // transformOrigin: "0 0" සමඟ 1:1 scale එකෙන් මුළු diagram එකම center කිරීම
      const translateX = -minX + padding;
      const translateY = -minY + padding;

      const dataUrl = await toPng(viewportElement, {
        backgroundColor: "#020617",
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
    <div className="relative h-150 w-full rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden">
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
        <Controls className="bg-slate-900! border-slate-700! text-white! [&>button]:bg-slate-800! [&>button]:border-slate-700! [&>button]:fill-slate-200!" />
        <MiniMap
          nodeStrokeWidth={3}
          className="bg-slate-900! border-slate-800!"
          maskColor="rgba(15, 23, 42, 0.7)"
        />

        {/* Export PNG Button Panel */}
        <Panel position="top-left">
          <button
            onClick={handleDownloadPng}
            disabled={exporting}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2 text-xs font-semibold text-slate-200 shadow-lg backdrop-blur-md hover:border-indigo-500/50 hover:bg-slate-800 hover:text-white disabled:opacity-50 transition-all"
          >
            {exporting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />
                Exporting...
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5 text-indigo-400" />
                Export PNG
              </>
            )}
          </button>
        </Panel>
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

export default function ArchitectureFlow(props: ArchitectureFlowProps) {
  return (
    <ReactFlowProvider>
      <FlowCanvas {...props} />
    </ReactFlowProvider>
  );
}