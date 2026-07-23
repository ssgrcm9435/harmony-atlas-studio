"use client";

import type { ChangeEvent } from "react";
import { Layers3, Route, Sparkles, X } from "lucide-react";
import { MODE_LABELS, NOTE_NAMES_FLAT, NOTE_NAMES_SHARP } from "@/lib/music/constants";
import { HARMONY_PRESETS } from "@/lib/music/presets";
import { chordSymbol, voicedChord } from "@/lib/music/theory";
import type { ModeName } from "@/lib/music/types";
import { useHarmonyStore } from "@/lib/store";

function Switch({ checked, onChange, label, description }: { checked: boolean; onChange: () => void; label: string; description: string }) {
  return (
    <button className="switch-row" onClick={onChange} role="switch" aria-checked={checked}>
      <span><strong>{label}</strong><small>{description}</small></span>
      <span className={`switch ${checked ? "is-on" : ""}`}><span /></span>
    </button>
  );
}

export function ExplorerPanel({ mobile = false }: { mobile?: boolean }) {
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
        <div><span>Harmony space</span><h2>Explore</h2></div>
        {mobile && <button className="icon-button" onClick={() => state.setExplorerOpen(false)}><X size={18} /></button>}
      </div>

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
            <span>Mode</span>
            <select value={state.mode} onChange={(event: ChangeEvent<HTMLSelectElement>) => state.setMode(event.target.value as ModeName)}>
              {Object.entries(MODE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>
        <div className="segmented-control" aria-label="Notation">
          <button className={state.notation === "sharp" ? "is-active" : ""} onClick={() => state.setNotation("sharp")}>Sharps</button>
          <button className={state.notation === "flat" ? "is-active" : ""} onClick={() => state.setNotation("flat")}>Flats</button>
        </div>
      </section>

      <section className="panel-section">
        <div className="section-label"><Layers3 size={14} /> Atlas depth</div>
        <div className="density-control">
          {([
            [1, "Core", "Diatonic"],
            [2, "Composer", "Applied + borrowed"],
            [3, "Atlas", "Chromatic network"],
          ] as const).map(([value, title, subtitle]) => (
            <button key={value} className={state.density === value ? "is-active" : ""} onClick={() => state.setDensity(value)}>
              <strong>{title}</strong><small>{subtitle}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="panel-section panel-section--switches">
        <Switch checked={state.showSevenths} onChange={state.toggleSevenths} label="Seventh-chord map" description="Extend diatonic sonorities" />
        <Switch checked={state.showSecondaryDominants} onChange={state.toggleSecondaryDominants} label="Applied dominants" description="V7 of each target" />
        <Switch checked={state.showBorrowed} onChange={state.toggleBorrowed} label="Modal mixture" description="Parallel-mode colors" />
        <Switch checked={state.showCommonTone} onChange={state.toggleCommonTone} label="Common-tone links" description="Dense analytical layer" />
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

      <div className="legend">
        <span><i className="legend-dot legend-dot--tonic" />Tonic</span>
        <span><i className="legend-dot legend-dot--predominant" />Predominant</span>
        <span><i className="legend-dot legend-dot--dominant" />Dominant</span>
        <span><i className="legend-dot legend-dot--borrowed" />Borrowed</span>
      </div>
    </aside>
  );
}
