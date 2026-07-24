"use client";

import { useMemo, useRef, type ChangeEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileJson,
  GripVertical,
  Pause,
  Play,
  Repeat2,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { playChord, stopAudio } from "@/lib/audio/audio-engine";
import { analyzeProgression } from "@/lib/music/analysis";
import { downloadBlob, progressionToMidi } from "@/lib/music/midi";
import { voiceLeadingScore } from "@/lib/music/voice-leading";
import type { ProgressionChord } from "@/lib/music/types";
import { useHarmonyStore } from "@/lib/store";

const sleep = (milliseconds: number) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));

function isProgressionChord(value: unknown): value is ProgressionChord {
  if (!value || typeof value !== "object") return false;
  const chord = value as Partial<ProgressionChord>;
  return typeof chord.symbol === "string"
    && typeof chord.chordId === "string"
    && Array.isArray(chord.notes)
    && chord.notes.every((note) => typeof note === "number")
    && typeof chord.beats === "number";
}

export function ProgressionDock() {
  const progression = useHarmonyStore((state) => state.progression);
  const activeStep = useHarmonyStore((state) => state.activeStep);
  const bpm = useHarmonyStore((state) => state.bpm);
  const tonic = useHarmonyStore((state) => state.tonic);
  const loop = useHarmonyStore((state) => state.loop);
  const isPlaying = useHarmonyStore((state) => state.isPlaying);
  const audioEnabled = useHarmonyStore((state) => state.audioEnabled);
  const setBpm = useHarmonyStore((state) => state.setBpm);
  const toggleLoop = useHarmonyStore((state) => state.toggleLoop);
  const setActiveStep = useHarmonyStore((state) => state.setActiveStep);
  const setIsPlaying = useHarmonyStore((state) => state.setIsPlaying);
  const removeChord = useHarmonyStore((state) => state.removeChord);
  const moveChord = useHarmonyStore((state) => state.moveChord);
  const updateChordBeats = useHarmonyStore((state) => state.updateChordBeats);
  const clearProgression = useHarmonyStore((state) => state.clearProgression);
  const setProgression = useHarmonyStore((state) => state.setProgression);
  const playbackToken = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const score = useMemo(() => voiceLeadingScore(progression), [progression]);
  const analysis = useMemo(() => analyzeProgression(progression, tonic), [progression, tonic]);

  const stop = () => {
    playbackToken.current += 1;
    stopAudio();
    setIsPlaying(false);
    setActiveStep(-1);
  };

  const play = async () => {
    if (progression.length === 0) return;
    if (isPlaying) {
      stop();
      return;
    }
    const token = playbackToken.current + 1;
    playbackToken.current = token;
    setIsPlaying(true);

    do {
      for (let index = 0; index < progression.length; index += 1) {
        if (playbackToken.current !== token) return;
        const chord = progression[index];
        setActiveStep(index);
        if (audioEnabled) await playChord(chord.notes, Math.max(0.15, (60 / bpm) * chord.beats * 0.9));
        await sleep((60_000 / bpm) * chord.beats);
      }
    } while (loop && playbackToken.current === token);

    if (playbackToken.current === token) {
      setIsPlaying(false);
      setActiveStep(-1);
    }
  };

  const exportMidi = () => {
    if (progression.length === 0) return;
    downloadBlob(progressionToMidi(progression, bpm), "harmony-atlas-progression.mid");
  };

  const exportJson = () => {
    const payload = JSON.stringify({
      app: "Harmony Atlas Studio",
      version: 2,
      bpm,
      tonic,
      progression,
      analysis,
    }, null, 2);
    downloadBlob(new Blob([payload], { type: "application/json" }), "harmony-atlas-project.json");
  };

  const importJson = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as { bpm?: unknown; progression?: unknown };
      if (!Array.isArray(parsed.progression) || !parsed.progression.every(isProgressionChord)) {
        throw new Error("Invalid Harmony Atlas progression file.");
      }
      setProgression(parsed.progression.map((chord) => ({ ...chord, uid: crypto.randomUUID() })));
      if (typeof parsed.bpm === "number") setBpm(parsed.bpm);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Unable to import this JSON file.");
    }
  };

  return (
    <section className="progression-dock">
      <div className="transport">
        <button className="transport-play" onClick={play} disabled={progression.length === 0}>
          {isPlaying ? <Pause size={19} /> : <Play size={19} fill="currentColor" />}
        </button>
        <label className="bpm-field"><span>BPM</span><input type="number" min={30} max={240} value={bpm} onChange={(event: ChangeEvent<HTMLInputElement>) => setBpm(Number(event.target.value))} /></label>
        <button className={`icon-button ${loop ? "is-active" : ""}`} onClick={toggleLoop} title="Loop progression"><Repeat2 size={18} /></button>
      </div>

      <div className="progression-track">
        {progression.length === 0 ? (
          <div className="progression-empty"><strong>Your progression is empty</strong><span>Double-click graph nodes or use “Add to progression”.</span></div>
        ) : progression.map((chord, index) => (
          <div key={chord.uid} className={`progression-chip ${activeStep === index ? "is-active" : ""}`}>
            <GripVertical size={14} className="progression-chip__grip" />
            <span className="progression-chip__number">{index + 1}</span>
            <strong>{chord.symbol}</strong>
            <label className="progression-chip__beats">
              <input
                aria-label={`${chord.symbol} duration in beats`}
                type="number"
                min={0.25}
                max={16}
                step={0.25}
                value={chord.beats}
                onChange={(event: ChangeEvent<HTMLInputElement>) => updateChordBeats(chord.uid, Number(event.target.value))}
              />
              <span>beats</span>
            </label>
            <div className="progression-chip__actions">
              <button onClick={() => moveChord(index, index - 1)} disabled={index === 0} title="Move left"><ChevronLeft size={13} /></button>
              <button onClick={() => moveChord(index, index + 1)} disabled={index === progression.length - 1} title="Move right"><ChevronRight size={13} /></button>
              <button onClick={() => removeChord(chord.uid)} title="Remove"><X size={13} /></button>
            </div>
          </div>
        ))}
      </div>

      <div className="dock-actions">
        <div className="progression-analysis" title="Automatic harmonic summary">
          <span>{analysis.cadence}</span>
          <small>{analysis.totalBeats} beats · {analysis.uniquePitchClasses} pitch classes · continuity {analysis.commonToneContinuity}%</small>
        </div>
        <div className="voice-score" title="Estimated economy of semitone movement between adjacent chords">
          <span>Voice leading</span><strong>{score}</strong>
        </div>
        <button className="icon-button" onClick={exportMidi} disabled={progression.length === 0} title="Export MIDI"><Download size={18} /></button>
        <button className="icon-button" onClick={exportJson} disabled={progression.length === 0} title="Export project JSON"><FileJson size={18} /></button>
        <button className="icon-button" onClick={() => fileInput.current?.click()} title="Import project JSON"><Upload size={18} /></button>
        <input ref={fileInput} className="visually-hidden" type="file" accept="application/json,.json" onChange={importJson} />
        <button className="icon-button danger" onClick={clearProgression} disabled={progression.length === 0} title="Clear progression"><Trash2 size={18} /></button>
      </div>
    </section>
  );
}
