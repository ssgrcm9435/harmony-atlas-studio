"use client";

import type { MouseEvent } from "react";
import { ArrowRight, CircleDot, Compass, GitBranch, Keyboard, Music, Orbit, X } from "lucide-react";
import { useHarmonyStore } from "@/lib/store";

export function HelpDialog() {
  const open = useHarmonyStore((state) => state.helpOpen);
  const setOpen = useHarmonyStore((state) => state.setHelpOpen);
  if (!open) return null;

  return (
    <div className="modal-backdrop" onMouseDown={() => setOpen(false)}>
      <section className="help-dialog" onMouseDown={(event: MouseEvent<HTMLElement>) => event.stopPropagation()} role="dialog" aria-modal="true">
        <header><div><span>Complete guide</span><h2>Read the advanced harmony atlas</h2></div><button className="icon-button" onClick={() => setOpen(false)}><X size={18} /></button></header>
        <div className="help-grid">
          <article><CircleDot size={20} /><h3>Nodes are contextual chords</h3><p>Color indicates function. Roman numerals describe the local key. In Universe view, the same symbol can appear several times because its function changes by context.</p></article>
          <article><GitBranch size={20} /><h3>Arrows are harmonic tendencies</h3><p>Animated paths show dominant resolution or modulation. Dashed paths identify borrowed harmony, substitutions, diminished links, and common-tone voice leading.</p></article>
          <article><Orbit size={20} /><h3>Universe view is recursive</h3><p>Choose up to three context levels. Select any chord and use “Recenter harmony universe” to grow a new harmonic world from that chord.</p></article>
          <article><Music size={20} /><h3>Compose and analyze</h3><p>Double-click nodes to build a progression. Edit duration, hear playback, inspect cadence and continuity, then export MIDI or project JSON.</p></article>
          <article><Compass size={20} /><h3>Advanced theory layers</h3><p>Explore secondary dominants, diminished approaches, modal mixture, chromatic mediants, tritone substitutions, backdoor cadences, Neapolitan sixth, and augmented-sixth chords.</p></article>
          <article><Keyboard size={20} /><h3>Search the vocabulary</h3><p>Press Ctrl/⌘ + K and search by symbol, alias, Roman numeral, function, scale, mode, or context.</p></article>
        </div>
        <div className="help-workflow">
          <strong>Recommended workflow</strong>
          <span>Choose key + mode</span><ArrowRight size={14} /><span>Select complexity</span><ArrowRight size={14} /><span>Open layers</span><ArrowRight size={14} /><span>Build + export</span>
        </div>
      </section>
    </div>
  );
}
