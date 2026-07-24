"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type MouseEvent } from "react";
import { Plus, Search, Volume2, X } from "lucide-react";
import { playChord } from "@/lib/audio/audio-engine";
import type { ChordDefinition, HarmonyGraph } from "@/lib/music/types";
import { useHarmonyStore } from "@/lib/store";

export function SearchPalette({ graph }: { graph: HarmonyGraph }) {
  const open = useHarmonyStore((state) => state.searchOpen);
  const setOpen = useHarmonyStore((state) => state.setSearchOpen);
  const setSelectedChord = useHarmonyStore((state) => state.setSelectedChord);
  const addChord = useHarmonyStore((state) => state.addChord);
  const audioEnabled = useHarmonyStore((state) => state.audioEnabled);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(!open);
      }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, setOpen]);

  useEffect(() => {
    if (open) window.setTimeout(() => inputRef.current?.focus(), 30);
    else setQuery("");
  }, [open]);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return graph.chords.slice(0, 14);
    return graph.chords.filter((chord) =>
      [chord.symbol, chord.roman, chord.functionLabel, chord.description, chord.source, chord.contextLabel ?? "", ...chord.aliases, ...chord.compatibleScales]
        .join(" ")
        .toLowerCase()
        .includes(normalized),
    ).slice(0, 20);
  }, [graph, query]);

  const choose = async (chord: ChordDefinition) => {
    setSelectedChord(chord.id);
    setOpen(false);
    if (audioEnabled) await playChord(chord.notes);
  };

  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={() => setOpen(false)}>
      <section className="command-palette" onMouseDown={(event: MouseEvent<HTMLElement>) => event.stopPropagation()} role="dialog" aria-modal="true" aria-label="Search harmony map">
        <div className="command-input">
          <Search size={18} />
          <input ref={inputRef} value={query} onChange={(event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)} placeholder="Search Cmaj7, altered, N6, tritone sub, Dorian…" />
          <button className="icon-button" onClick={() => setOpen(false)}><X size={17} /></button>
        </div>
        <div className="command-results">
          {results.length === 0 ? <div className="command-empty">No matching chord in the current atlas.</div> : results.map((chord) => (
            <div className="command-row" key={chord.id}>
              <button className="command-row__main" onClick={() => choose(chord)}>
                <span className={`destination-badge destination-badge--${chord.group}`}>{chord.symbol}</span>
                <span><strong>{chord.functionLabel}</strong><small>{chord.roman} · {chord.contextLabel ?? chord.source}</small></span>
                <Volume2 size={16} />
              </button>
              <button className="command-row__add" onClick={() => addChord({ chordId: chord.id, symbol: chord.symbol, notes: chord.notes, beats: 4 })} title="Add to progression"><Plus size={17} /></button>
            </div>
          ))}
        </div>
        <footer className="command-footer"><span>Enter to inspect</span><span>Double-click a graph node to add</span><kbd>Esc</kbd></footer>
      </section>
    </div>
  );
}
