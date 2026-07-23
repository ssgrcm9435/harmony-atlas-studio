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
  const showSevenths = useHarmonyStore((state) => state.showSevenths);
  const showSecondaryDominants = useHarmonyStore((state) => state.showSecondaryDominants);
  const showBorrowed = useHarmonyStore((state) => state.showBorrowed);
  const showCommonTone = useHarmonyStore((state) => state.showCommonTone);
  const theme = useHarmonyStore((state) => state.theme);
  const selectedChordId = useHarmonyStore((state) => state.selectedChordId);
  const setSelectedChord = useHarmonyStore((state) => state.setSelectedChord);

  const graph = useMemo(() => buildHarmonyGraph({
    tonic,
    mode,
    notation,
    density,
    showSevenths,
    showSecondaryDominants,
    showBorrowed,
    showCommonTone,
  }), [tonic, mode, notation, density, showSevenths, showSecondaryDominants, showBorrowed, showCommonTone]);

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
      <TopBar />
      <div className="studio-workspace">
        <div className="desktop-panel"><ExplorerPanel /></div>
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
