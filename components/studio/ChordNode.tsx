"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Volume2 } from "lucide-react";
import type { ChordNodeData } from "@/lib/music/graph";

export function ChordNode({ data, selected }: NodeProps) {
  const { chord } = data as ChordNodeData;
  return (
    <div
      className={`chord-node chord-node--${chord.group} ${selected ? "is-selected" : ""}`}
      aria-label={`${chord.symbol}, ${chord.functionLabel}`}
    >
      <Handle type="target" position={Position.Top} className="chord-handle" />
      <span className="chord-node__roman">{chord.roman}</span>
      <span className="chord-node__symbol">{chord.symbol}</span>
      <span className="chord-node__play" aria-hidden="true"><Volume2 size={11} /></span>
      <Handle type="source" position={Position.Bottom} className="chord-handle" />
    </div>
  );
}
