"use client";

import type { ChangeEvent } from "react";
import {
  Atom,
  BookOpenCheck,
  CircleDotDashed,
  GitFork,
  Layers3,
  Network,
  Orbit,
  Route,
  Sparkles,
  X,
} from "lucide-react";
import { MODE_DEFINITIONS, NOTE_NAMES_FLAT, NOTE_NAMES_SHARP } from "@/lib/music/constants";
import { HARMONY_PRESETS } from "@/lib/music/presets";
import { chordSymbol, voicedChord } from "@/lib/music/theory";
import type { AtlasView, ChordComplexity, HarmonyGraph, ModeName } from "@/lib/music/types";
import { useHarmonyStore } from "@/lib/store";

function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  description: string;
}) {
  return (
    <button className="switch-row" onClick={onChange} role="switch" aria-checked={checked}>
      <span><strong>{label}</strong><small>{description}</small></span>
      <span className={`switch ${checked ? "is-on" : ""}`}><span /></span>
    </button>
  );
}

export function ExplorerPanel({ graph, mobile = false }: { graph: HarmonyGraph; mobile?: boolean }) {
  const state = useHarmonyStore();
  const names = state.notation === "flat" ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP;

  const applyPreset = (preset: (typeof HARMONY_PRESETS)[number]) => {
    state.setTonic(preset.tonic);
    state.setMode(preset.mode);
    const progression = preset.symbols.map((item) => ({
      uid: crypto.randomUUID(),
      chordId: `preset-${item.root}-${item.quality}`,
      symbol: chordSymbol(item.root, item.quality, state.notation),
      notes: voicedChord(item.root, item.quality, 4),
      beats: 4,
    }));
    state.setProgression(progression);
    if (mobile) state.setExplorerOpen(false);
  };

  return (
    <aside className={`side-panel explorer-panel ${mobile ? "side-panel--mobile" : ""}`}>
      <div className="panel-heading">
        <div><span>Harmony engine</span><h2>Explore</h2></div>
        {mobile && <button className="icon-button" onClick={() => state.setExplorerOpen(false)}><X size={18} /></button>}
      </div>

      <section className="atlas-stat-card" aria-label="Current graph statistics">
        <span><strong>{graph.statistics.chordCount}</strong><small>chords</small></span>
        <span><strong>{graph.statistics.edgeCount}</strong><small>paths</small></span>
        <span><strong>{graph.statistics.contextCount}</strong><small>contexts</small></span>
      </section>

      <section className="panel-section">
        <div className="section-label"><Network size={14} /> Atlas architecture</div>
        <div className="view-control">
          {([
            ["functional", "Functional", "One key, complete analysis", Route],
            ["universe", "Universe", "Recursive harmonic branches", Orbit],
          ] as const).map(([value, title, subtitle, Icon]) => (
            <button
              key={value}
              className={state.view === value ? "is-active" : ""}
              onClick={() => state.setView(value as AtlasView)}
            >
              <Icon size={16} /><span><strong>{title}</strong><small>{subtitle}</small></span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel-section">
        <div className="section-label"><Route size={14} /> Tonal center</div>
        <div className="field-grid">
          <label className="field">
            <span>Key</span>
            <select value={state.tonic} onChange={(event: ChangeEvent<HTMLSelectElement>) => state.setTonic(Number(event.target.value))}>
              {names.map((name, index) => <option key={`${name}-${index}`} value={index}>{name}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Scale / mode</span>
            <select value={state.mode} onChange={(event: ChangeEvent<HTMLSelectElement>) => state.setMode(event.target.value as ModeName)}>
              {Object.entries(MODE_DEFINITIONS).map(([value, definition]) => (
                <option key={value} value={value}>{definition.label}</option>
              ))}
            </select>
          </label>
        </div>
        <p className="mode-description">{MODE_DEFINITIONS[state.mode].description}</p>
        <div className="segmented-control" aria-label="Notation">
          <button className={state.notation === "sharp" ? "is-active" : ""} onClick={() => state.setNotation("sharp")}>Sharps</button>
          <button className={state.notation === "flat" ? "is-active" : ""} onClick={() => state.setNotation("flat")}>Flats</button>
        </div>
      </section>

      <section className="panel-section">
        <div className="section-label"><BookOpenCheck size={14} /> Chord vocabulary</div>
        <div className="complexity-control">
          {([
            ["triads", "Triads", "3-note foundation"],
            ["sevenths", "7ths", "Functional + jazz"],
            ["extended", "Extensions", "9ths · 11ths · 13ths"],
          ] as const).map(([value, title, subtitle]) => (
            <button
              key={value}
              className={state.complexity === value ? "is-active" : ""}
              onClick={() => state.setComplexity(value as ChordComplexity)}
            >
              <strong>{title}</strong><small>{subtitle}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="panel-section">
        <div className="section-label"><Layers3 size={14} /> Atlas density</div>
        <div className="density-control">
          {([
            [1, "Core", "Diatonic"],
            [2, "Composer", "Applied + borrowed"],
            [3, "Master", "Global chromatic atlas"],
          ] as const).map(([value, title, subtitle]) => (
            <button key={value} className={state.density === value ? "is-active" : ""} onClick={() => state.setDensity(value)}>
              <strong>{title}</strong><small>{subtitle}</small>
            </button>
          ))}
        </div>
        {state.view === "universe" && (
          <div className="universe-depth">
            <span>Recursive depth</span>
            <div className="segmented-control">
              {([1, 2, 3] as const).map((value) => (
                <button key={value} className={state.universeDepth === value ? "is-active" : ""} onClick={() => state.setUniverseDepth(value)}>
                  {value === 1 ? "Local" : value === 2 ? "Branches" : "Deep atlas"}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="panel-section panel-section--switches">
        <div className="section-label"><Atom size={14} /> Advanced harmony layers</div>
        <Switch checked={state.showSecondaryDominants} onChange={state.toggleSecondaryDominants} label="Applied dominants" description="V7 of every diatonic target" />
        <Switch checked={state.showDiminished} onChange={state.toggleDiminished} label="Diminished network" description="Leading-tone and common-tone °7" />
        <Switch checked={state.showBorrowed} onChange={state.toggleBorrowed} label="Modal mixture" description="Parallel-mode borrowed chords" />
        <Switch checked={state.showSubstitutions} onChange={state.toggleSubstitutions} label="Jazz substitutions" description="Tritone sub + backdoor cadence" />
        <Switch checked={state.showChromaticMediants} onChange={state.toggleChromaticMediants} label="Chromatic mediants" description="Cinematic third-related regions" />
        <Switch checked={state.showClassicalHarmony} onChange={state.toggleClassicalHarmony} label="Classical chromaticism" description="N6 and augmented-sixth families" />
        <Switch checked={state.showCommonTone} onChange={state.toggleCommonTone} label="Common-tone links" description="Dense voice-leading network" />
      </section>

      <section className="panel-section presets-section">
        <div className="section-label"><Sparkles size={14} /> Progression presets</div>
        <div className="preset-list">
          {HARMONY_PRESETS.map((preset) => (
            <button key={preset.id} className="preset-card" onClick={() => applyPreset(preset)}>
              <strong>{preset.name}</strong>
              <span>{preset.description}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="legend legend--expanded">
        <span><i className="legend-dot legend-dot--tonic" />Tonic</span>
        <span><i className="legend-dot legend-dot--predominant" />Predominant</span>
        <span><i className="legend-dot legend-dot--dominant" />Dominant</span>
        <span><i className="legend-dot legend-dot--borrowed" />Borrowed</span>
        <span><CircleDotDashed size={11} /> Substitute / chromatic</span>
        <span><GitFork size={11} /> Modulation branch</span>
      </div>
    </aside>
  );
}
