"use client";

import { useEffect, useMemo } from "react";
import { buildHarmonyGraph } from "@/lib/music/graph";
import { useHarmonyStore } from "@/lib/store";
import { ExplorerPanel } from "./ExplorerPanel";
import { GraphCanvas } from "./GraphCanvas";
import { HelpDialog } from "./HelpDialog";
import { InspectorPanel } from "./InspectorPanel";
import { MobileDrawers } from "./MobileDrawers";
import { ProgressionDock } from "./ProgressionDock";
import { SearchPalette } from "./SearchPalette";
import { TopBar } from "./TopBar";

export function HarmonyStudio() {
  const tonic = useHarmonyStore((state) => state.tonic);
  const mode = useHarmonyStore((state) => state.mode);
  const notation = useHarmonyStore((state) => state.notation);
  const density = useHarmonyStore((state) => state.density);
  const view = useHarmonyStore((state) => state.view);
  const universeDepth = useHarmonyStore((state) => state.universeDepth);
  const complexity = useHarmonyStore((state) => state.complexity);
  const showSecondaryDominants = useHarmonyStore((state) => state.showSecondaryDominants);
  const showBorrowed = useHarmonyStore((state) => state.showBorrowed);
  const showCommonTone = useHarmonyStore((state) => state.showCommonTone);
  const showDiminished = useHarmonyStore((state) => state.showDiminished);
  const showSubstitutions = useHarmonyStore((state) => state.showSubstitutions);
  const showChromaticMediants = useHarmonyStore((state) => state.showChromaticMediants);
  const showClassicalHarmony = useHarmonyStore((state) => state.showClassicalHarmony);
  const theme = useHarmonyStore((state) => state.theme);
  const selectedChordId = useHarmonyStore((state) => state.selectedChordId);
  const setSelectedChord = useHarmonyStore((state) => state.setSelectedChord);

  const graph = useMemo(() => buildHarmonyGraph({
    tonic,
    mode,
    notation,
    density,
    view,
    universeDepth,
    complexity,
    showSecondaryDominants,
    showBorrowed,
    showCommonTone,
    showDiminished,
    showSubstitutions,
    showChromaticMediants,
    showClassicalHarmony,
  }), [
    tonic,
    mode,
    notation,
    density,
    view,
    universeDepth,
    complexity,
    showSecondaryDominants,
    showBorrowed,
    showCommonTone,
    showDiminished,
    showSubstitutions,
    showChromaticMediants,
    showClassicalHarmony,
  ]);

  const selected = graph.chords.find((chord) => chord.id === selectedChordId) ?? null;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    if (selectedChordId && !graph.chords.some((chord) => chord.id === selectedChordId)) setSelectedChord(null);
  }, [graph, selectedChordId, setSelectedChord]);

  return (
    <main className="studio-shell">
      <TopBar graph={graph} />
      <div className="studio-workspace">
        <div className="desktop-panel"><ExplorerPanel graph={graph} /></div>
        <GraphCanvas graph={graph} />
        <div className="desktop-panel"><InspectorPanel graph={graph} selected={selected} /></div>
      </div>
      <ProgressionDock />
      <SearchPalette graph={graph} />
      <HelpDialog />
      <MobileDrawers graph={graph} selected={selected} />
    </main>
  );
}
