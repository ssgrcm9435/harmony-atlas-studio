"use client";

import { useEffect, useMemo } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type NodeMouseHandler,
} from "@xyflow/react";
import { Maximize2, MousePointer2 } from "lucide-react";
import { playChord } from "@/lib/audio/audio-engine";
import { toReactFlowGraph } from "@/lib/music/graph";
import type { HarmonyGraph } from "@/lib/music/types";
import { useHarmonyStore } from "@/lib/store";
import { ChordNode } from "./ChordNode";

const nodeTypes = { chord: ChordNode };

function CanvasContent({ graph }: { graph: HarmonyGraph }) {
  const { fitView } = useReactFlow();
  const selectedChordId = useHarmonyStore((state) => state.selectedChordId);
  const setSelectedChord = useHarmonyStore((state) => state.setSelectedChord);
  const addChord = useHarmonyStore((state) => state.addChord);
  const audioEnabled = useHarmonyStore((state) => state.audioEnabled);
  const density = useHarmonyStore((state) => state.density);
  const { nodes, edges } = useMemo(() => toReactFlowGraph(graph), [graph]);

  useEffect(() => {
    const id = window.setTimeout(() => fitView({ padding: 0.22, duration: 550 }), 80);
    return () => window.clearTimeout(id);
  }, [fitView, graph]);

  const onNodeClick: NodeMouseHandler = async (_, node) => {
    const chord = graph.chords.find((item) => item.id === node.id);
    if (!chord) return;
    setSelectedChord(chord.id);
    if (audioEnabled) await playChord(chord.notes);
  };

  const onNodeDoubleClick: NodeMouseHandler = (_, node) => {
    const chord = graph.chords.find((item) => item.id === node.id);
    if (!chord) return;
    addChord({ chordId: chord.id, symbol: chord.symbol, notes: chord.notes, beats: 4 });
  };

  const selectedNodes = nodes.map((node) => ({ ...node, selected: node.id === selectedChordId }));

  return (
    <ReactFlow
      nodes={selectedNodes}
      edges={edges}
      nodeTypes={nodeTypes}
      onNodeClick={onNodeClick}
      onNodeDoubleClick={onNodeDoubleClick}
      minZoom={0.18}
      maxZoom={2.4}
      fitView
      fitViewOptions={{ padding: 0.22 }}
      proOptions={{ hideAttribution: true }}
      selectionOnDrag={false}
      panOnScroll
      zoomOnPinch
      zoomOnScroll
      nodesConnectable={false}
      deleteKeyCode={null}
      className="harmony-flow"
    >
      <Background variant={BackgroundVariant.Dots} gap={24} size={1} />
      <Controls showInteractive={false} position="bottom-left" />
      {density === 3 && <MiniMap pannable zoomable position="bottom-right" nodeStrokeWidth={3} />}
      <Panel position="top-left" className="canvas-hint">
        <MousePointer2 size={14} /> Click to audition · double-click to add
      </Panel>
      <Panel position="top-right">
        <button className="icon-button canvas-fit" onClick={() => fitView({ padding: 0.2, duration: 450 })} title="Fit graph">
          <Maximize2 size={17} />
        </button>
      </Panel>
    </ReactFlow>
  );
}

export function GraphCanvas({ graph }: { graph: HarmonyGraph }) {
  return (
    <div className="graph-canvas">
      <ReactFlowProvider>
        <CanvasContent graph={graph} />
      </ReactFlowProvider>
    </div>
  );
}
