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
  X,
} from "lucide-react";
import { playChord, stopAudio } from "@/lib/audio/audio-engine";
import { downloadBlob, progressionToMidi } from "@/lib/music/midi";
import { voiceLeadingScore } from "@/lib/music/voice-leading";
import { useHarmonyStore } from "@/lib/store";

const sleep = (milliseconds: number) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));

export function ProgressionDock() {
  const progression = useHarmonyStore((state) => state.progression);
  const activeStep = useHarmonyStore((state) => state.activeStep);
  const bpm = useHarmonyStore((state) => state.bpm);
  const loop = useHarmonyStore((state) => state.loop);
  const isPlaying = useHarmonyStore((state) => state.isPlaying);
  const audioEnabled = useHarmonyStore((state) => state.audioEnabled);
  const setBpm = useHarmonyStore((state) => state.setBpm);
  const toggleLoop = useHarmonyStore((state) => state.toggleLoop);
  const setActiveStep = useHarmonyStore((state) => state.setActiveStep);
  const setIsPlaying = useHarmonyStore((state) => state.setIsPlaying);
  const removeChord = useHarmonyStore((state) => state.removeChord);
  const moveChord = useHarmonyStore((state) => state.moveChord);
  const clearProgression = useHarmonyStore((state) => state.clearProgression);
  const playbackToken = useRef(0);
  const score = useMemo(() => voiceLeadingScore(progression), [progression]);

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
    const payload = JSON.stringify({ app: "Harmony Atlas Studio", version: 1, bpm, progression }, null, 2);
    downloadBlob(new Blob([payload], { type: "application/json" }), "harmony-atlas-progression.json");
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
            <span className="progression-chip__beats">{chord.beats} beats</span>
            <div className="progression-chip__actions">
              <button onClick={() => moveChord(index, index - 1)} disabled={index === 0} title="Move left"><ChevronLeft size={13} /></button>
              <button onClick={() => moveChord(index, index + 1)} disabled={index === progression.length - 1} title="Move right"><ChevronRight size={13} /></button>
              <button onClick={() => removeChord(chord.uid)} title="Remove"><X size={13} /></button>
            </div>
          </div>
        ))}
      </div>

      <div className="dock-actions">
        <div className="voice-score" title="Estimated economy of semitone movement between adjacent chords">
          <span>Voice leading</span><strong>{score}</strong>
        </div>
        <button className="icon-button" onClick={exportMidi} disabled={progression.length === 0} title="Export MIDI"><Download size={18} /></button>
        <button className="icon-button" onClick={exportJson} disabled={progression.length === 0} title="Export JSON"><FileJson size={18} /></button>
        <button className="icon-button danger" onClick={clearProgression} disabled={progression.length === 0} title="Clear progression"><Trash2 size={18} /></button>
      </div>
    </section>
  );
}
