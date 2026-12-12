import dagre from "dagre";
import { Node, Edge, Position } from "@xyflow/react";
import { ArchNode, ArchEdge } from "@/types/analysis";

const NODE_WIDTH = 240;
const NODE_HEIGHT = 95;

export function getLayoutedElements(
  archNodes: ArchNode[],
  archEdges: ArchEdge[],
  direction: "TB" | "LR" = "TB",
  theme: "light" | "dark" = "light"
): { nodes: Node[]; edges: Edge[] } {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({ rankdir: direction, nodesep: 90, ranksep: 120 });

  archNodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  });

  archEdges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const isHorizontal = direction === "LR";
  const isDark = theme === "dark";

  const nodes: Node[] = archNodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      id: node.id,
      type: "custom",
      targetPosition: isHorizontal ? Position.Left : Position.Top,
      sourcePosition: isHorizontal ? Position.Right : Position.Bottom,
      position: {
        x: nodeWithPosition.x - NODE_WIDTH / 2,
        y: nodeWithPosition.y - NODE_HEIGHT / 2,
      },
      data: { ...node },
    };
  });

  const edges: Edge[] = archEdges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.label,
    animated: true,
    style: { stroke: isDark ? "#52525b" : "#a1a1aa", strokeWidth: 1.5 },
    labelStyle: {
      fill: isDark ? "#d4d4d8" : "#27272a",
      fontSize: 10,
      fontWeight: 500,
      fontFamily: "var(--font-geist-mono), monospace",
    },
    labelBgStyle: {
      fill: isDark ? "#18181b" : "#ffffff",
      fillOpacity: 0.95,
    },
    labelBgPadding: [6, 3] as [number, number],
    labelBgBorderRadius: 4,
  }));

  return { nodes, edges };
}
