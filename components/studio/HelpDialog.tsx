"use client";

import type { MouseEvent } from "react";
import { ArrowRight, CircleDot, GitBranch, Keyboard, Music, X } from "lucide-react";
import { useHarmonyStore } from "@/lib/store";

export function HelpDialog() {
  const open = useHarmonyStore((state) => state.helpOpen);
  const setOpen = useHarmonyStore((state) => state.setHelpOpen);
  if (!open) return null;

  return (
    <div className="modal-backdrop" onMouseDown={() => setOpen(false)}>
      <section className="help-dialog" onMouseDown={(event: MouseEvent<HTMLElement>) => event.stopPropagation()} role="dialog" aria-modal="true">
        <header><div><span>Quick guide</span><h2>Read the harmony atlas</h2></div><button className="icon-button" onClick={() => setOpen(false)}><X size={18} /></button></header>
        <div className="help-grid">
          <article><CircleDot size={20} /><h3>Nodes are chords</h3><p>Color indicates harmonic function. The Roman numeral shows the chord’s role inside the selected key and mode.</p></article>
          <article><GitBranch size={20} /><h3>Arrows are tendencies</h3><p>Solid paths show functional motion. Animated gold paths are dominant resolutions. Dashed paths introduce borrowed or common-tone color.</p></article>
          <article><Music size={20} /><h3>Audition and compose</h3><p>Click a node to hear and inspect it. Double-click to append it to the progression timeline.</p></article>
          <article><Keyboard size={20} /><h3>Search quickly</h3><p>Press Ctrl/⌘ + K to find chords by symbol, function, Roman numeral, or source.</p></article>
        </div>
        <div className="help-workflow">
          <strong>Recommended workflow</strong>
          <span>Choose key and mode</span><ArrowRight size={14} /><span>Explore paths</span><ArrowRight size={14} /><span>Build progression</span><ArrowRight size={14} /><span>Export MIDI</span>
        </div>
      </section>
    </div>
  );
}
