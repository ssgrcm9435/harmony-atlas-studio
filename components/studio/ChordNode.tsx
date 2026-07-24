"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Orbit, Volume2 } from "lucide-react";
import type { ChordNodeData } from "@/lib/music/graph";

export function ChordNode({ data, selected }: NodeProps) {
  const { chord } = data as ChordNodeData;
  const contextual = chord.source === "universe";
  return (
    <div
      className={`chord-node chord-node--${chord.group} ${selected ? "is-selected" : ""} ${contextual ? "is-contextual" : ""}`}
      aria-label={`${chord.symbol}, ${chord.functionLabel}`}
      title={chord.contextLabel ? `${chord.symbol} · ${chord.contextLabel}` : chord.symbol}
    >
      <Handle type="target" position={Position.Top} className="chord-handle" />
      {contextual && chord.degree === 0 && <span className="chord-node__context"><Orbit size={9} />{(chord.depth ?? 0) + 1}</span>}
      <span className="chord-node__roman">{chord.roman}</span>
      <span className="chord-node__symbol">{chord.symbol}</span>
      <span className="chord-node__play" aria-hidden="true"><Volume2 size={11} /></span>
      <Handle type="source" position={Position.Bottom} className="chord-handle" />
    </div>
  );
}
