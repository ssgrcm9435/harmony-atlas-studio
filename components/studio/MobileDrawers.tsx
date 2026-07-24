"use client";

import type { MouseEvent } from "react";
import type { ChordDefinition, HarmonyGraph } from "@/lib/music/types";
import { useHarmonyStore } from "@/lib/store";
import { ExplorerPanel } from "./ExplorerPanel";
import { InspectorPanel } from "./InspectorPanel";

export function MobileDrawers({ graph, selected }: { graph: HarmonyGraph; selected: ChordDefinition | null }) {
  const explorerOpen = useHarmonyStore((state) => state.explorerOpen);
  const inspectorOpen = useHarmonyStore((state) => state.inspectorOpen);
  const setExplorerOpen = useHarmonyStore((state) => state.setExplorerOpen);
  const setInspectorOpen = useHarmonyStore((state) => state.setInspectorOpen);

  return (
    <>
      {explorerOpen && <div className="drawer-backdrop" onMouseDown={() => setExplorerOpen(false)}><div onMouseDown={(event: MouseEvent<HTMLDivElement>) => event.stopPropagation()}><ExplorerPanel graph={graph} mobile /></div></div>}
      {inspectorOpen && <div className="drawer-backdrop drawer-backdrop--right" onMouseDown={() => setInspectorOpen(false)}><div onMouseDown={(event: MouseEvent<HTMLDivElement>) => event.stopPropagation()}><InspectorPanel graph={graph} selected={selected} mobile /></div></div>}
    </>
  );
}
