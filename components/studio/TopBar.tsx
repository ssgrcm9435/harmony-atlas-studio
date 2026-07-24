"use client";

import {
  BookOpen,
  Compass,
  Moon,
  PanelLeftOpen,
  PanelRightOpen,
  Search,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { HarmonyGraph } from "@/lib/music/types";
import { useHarmonyStore } from "@/lib/store";

export function TopBar({ graph }: { graph: HarmonyGraph }) {
  const theme = useHarmonyStore((state) => state.theme);
  const view = useHarmonyStore((state) => state.view);
  const audioEnabled = useHarmonyStore((state) => state.audioEnabled);
  const toggleTheme = useHarmonyStore((state) => state.toggleTheme);
  const toggleAudio = useHarmonyStore((state) => state.toggleAudio);
  const setExplorerOpen = useHarmonyStore((state) => state.setExplorerOpen);
  const setInspectorOpen = useHarmonyStore((state) => state.setInspectorOpen);
  const setSearchOpen = useHarmonyStore((state) => state.setSearchOpen);
  const setHelpOpen = useHarmonyStore((state) => state.setHelpOpen);

  return (
    <header className="topbar">
      <div className="topbar__brand">
        <div className="brand-mark"><Compass size={21} /></div>
        <div>
          <strong>Harmony Atlas</strong>
          <span>Advanced Composition Studio</span>
        </div>
      </div>

      <button className="search-trigger" onClick={() => setSearchOpen(true)}>
        <Search size={16} />
        <span>Search chords, functions, scales, substitutions</span>
        <kbd>⌘ K</kbd>
      </button>

      <div className="topbar__status">
        <span>{view === "universe" ? "Universe" : "Functional"}</span>
        <strong>{graph.statistics.chordCount}</strong>
        <small>nodes</small>
      </div>

      <nav className="topbar__actions" aria-label="Application controls">
        <button className="icon-button mobile-only" onClick={() => setExplorerOpen(true)} title="Open harmony controls">
          <PanelLeftOpen size={19} />
        </button>
        <button className="icon-button" onClick={toggleAudio} title={audioEnabled ? "Mute chord preview" : "Enable chord preview"}>
          {audioEnabled ? <Volume2 size={19} /> : <VolumeX size={19} />}
        </button>
        <button className="icon-button" onClick={toggleTheme} title="Toggle appearance">
          {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
        </button>
        <button className="icon-button" onClick={() => setHelpOpen(true)} title="Open guide">
          <BookOpen size={19} />
        </button>
        <button className="icon-button mobile-only" onClick={() => setInspectorOpen(true)} title="Open chord inspector">
          <PanelRightOpen size={19} />
        </button>
      </nav>
    </header>
  );
}
