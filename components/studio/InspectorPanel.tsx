"use client";

import { ArrowDownLeft, ArrowRight, Compass, Music2, Plus, Route, Volume2, X } from "lucide-react";
import { playChord } from "@/lib/audio/audio-engine";
import { midiToNoteName, qualityLabel } from "@/lib/music/theory";
import type { ChordDefinition, HarmonyGraph, ModeName } from "@/lib/music/types";
import { useHarmonyStore } from "@/lib/store";

function PianoStrip({ chord }: { chord: ChordDefinition }) {
  const active = new Set(chord.pitchClasses);
  const whitePcs = [0, 2, 4, 5, 7, 9, 11];
  const blackPcs = [1, 3, 6, 8, 10];
  const blackLeft = [12.5, 29, 54.5, 70.5, 87];
  return (
    <div className="piano-strip" aria-label={`${chord.symbol} piano notes`}>
      {whitePcs.map((pc) => <span key={pc} className={`white-key ${active.has(pc) ? "is-active" : ""}`} />)}
      {blackPcs.map((pc, index) => <span key={pc} className={`black-key ${active.has(pc) ? "is-active" : ""}`} style={{ left: `${blackLeft[index]}%` }} />)}
    </div>
  );
}

function EmptyInspector() {
  return (
    <div className="inspector-empty">
      <div className="empty-icon"><Music2 size={26} /></div>
      <h3>Select a chord</h3>
      <p>Click a node to hear it, inspect chord spelling, scale choices, harmonic function, and its strongest resolutions.</p>
    </div>
  );
}

function modeForChord(chord: ChordDefinition): ModeName {
  const minorQualities = new Set([
    "minor",
    "minor7",
    "minor9",
    "minor11",
    "minor13",
    "minor6",
    "minorAdd9",
    "minorMajor7",
    "halfDiminished7",
    "diminished",
    "diminished7",
    "diminishedMajor7",
  ]);
  return minorQualities.has(chord.quality) ? "naturalMinor" : "major";
}

export function InspectorPanel({ graph, selected, mobile = false }: { graph: HarmonyGraph; selected: ChordDefinition | null; mobile?: boolean }) {
  const state = useHarmonyStore();
  const outgoing = selected
    ? graph.edges
        .filter((edge) => edge.source === selected.id)
        .sort((a, b) => b.strength - a.strength)
        .slice(0, 8)
        .map((edge) => ({ edge, chord: graph.chords.find((chord) => chord.id === edge.target) }))
        .filter((item): item is { edge: (typeof graph.edges)[number]; chord: ChordDefinition } => Boolean(item.chord))
    : [];
  const incoming = selected
    ? graph.edges
        .filter((edge) => edge.target === selected.id)
        .sort((a, b) => b.strength - a.strength)
        .slice(0, 4)
        .map((edge) => ({ edge, chord: graph.chords.find((chord) => chord.id === edge.source) }))
        .filter((item): item is { edge: (typeof graph.edges)[number]; chord: ChordDefinition } => Boolean(item.chord))
    : [];

  const audition = async (chord: ChordDefinition) => {
    state.setSelectedChord(chord.id);
    if (state.audioEnabled) await playChord(chord.notes);
  };

  return (
    <aside className={`side-panel inspector-panel ${mobile ? "side-panel--mobile" : ""}`}>
      <div className="panel-heading">
        <div><span>Contextual analysis</span><h2>Inspector</h2></div>
        {mobile && <button className="icon-button" onClick={() => state.setInspectorOpen(false)}><X size={18} /></button>}
      </div>

      {!selected ? <EmptyInspector /> : (
        <div className="inspector-content">
          <section className={`chord-hero chord-hero--${selected.group}`}>
            <div>
              <span>{selected.roman}</span>
              <h3>{selected.symbol}</h3>
              <p>{qualityLabel(selected.quality)}</p>
            </div>
            <button className="round-play" onClick={() => audition(selected)} title="Play chord"><Volume2 size={20} /></button>
          </section>

          {selected.contextLabel && (
            <div className="context-chip"><Route size={13} /><span>{selected.contextLabel}</span>{selected.depth !== undefined && <small>depth {selected.depth + 1}</small>}</div>
          )}

          <PianoStrip chord={selected} />

          <section className="analysis-grid">
            <div className="analysis-grid__wide"><span>Formula</span><strong>{selected.formula}</strong></div>
            <div><span>Tension</span><strong>{selected.tension} / 5</strong></div>
            <div><span>Pitch classes</span><strong>{selected.pitchClasses.join(" · ")}</strong></div>
            <div className="analysis-grid__wide"><span>Voicing</span><strong>{selected.notes.map((note) => midiToNoteName(note, state.notation)).join(" · ")}</strong></div>
          </section>

          {selected.extensions.length > 0 && (
            <section className="tag-section">
              <span>Scale-derived upper structures</span>
              <div>{selected.extensions.map((extension) => <i key={extension}>{extension}</i>)}</div>
            </section>
          )}

          <section className="function-card">
            <span>Harmonic function</span>
            <strong>{selected.functionLabel}</strong>
            <p>{selected.description}</p>
          </section>

          <section className="scale-card">
            <span>Compatible improvisation scales</span>
            <div>{selected.compatibleScales.slice(0, 4).map((scale) => <strong key={scale}>{scale}</strong>)}</div>
          </section>

          <section className="alias-card">
            <span>Search aliases</span>
            <p>{selected.aliases.join(" · ")}</p>
          </section>

          <div className="inspector-actions">
            <button className="primary-button full-width" onClick={() => state.addChord({ chordId: selected.id, symbol: selected.symbol, notes: selected.notes, beats: 4 })}>
              <Plus size={17} /> Add to progression
            </button>
            <button className="secondary-button full-width" onClick={() => state.exploreAsCenter(selected.root, modeForChord(selected))}>
              <Compass size={17} /> Recenter harmony universe
            </button>
          </div>

          <section className="destinations">
            <div className="section-label">Suggested destinations</div>
            {outgoing.length === 0 ? <p className="muted-copy">No direct pathways in the current filter.</p> : outgoing.map(({ edge, chord }) => (
              <button key={edge.id} className="destination-row" onClick={() => audition(chord)}>
                <span className={`destination-badge destination-badge--${chord.group}`}>{chord.symbol}</span>
                <span><strong>{chord.roman}</strong><small>{edge.label}</small></span>
                <ArrowRight size={15} />
              </button>
            ))}
          </section>

          {incoming.length > 0 && (
            <section className="destinations incoming-paths">
              <div className="section-label">Approaches into this chord</div>
              {incoming.map(({ edge, chord }) => (
                <button key={edge.id} className="destination-row" onClick={() => audition(chord)}>
                  <ArrowDownLeft size={14} />
                  <span className={`destination-badge destination-badge--${chord.group}`}>{chord.symbol}</span>
                  <span><strong>{chord.roman}</strong><small>{edge.label}</small></span>
                </button>
              ))}
            </section>
          )}
        </div>
      )}
    </aside>
  );
}
