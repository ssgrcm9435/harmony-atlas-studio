import {
  MODE_INTERVALS,
  NOTE_NAMES_FLAT,
  NOTE_NAMES_SHARP,
  QUALITY_INTERVALS,
  QUALITY_LABEL,
  QUALITY_SUFFIX,
  SEVENTH_QUALITIES,
  TRIAD_QUALITIES,
} from "./constants";
import type { ChordQuality, ModeName, Notation } from "./types";

export const mod12 = (value: number) => ((value % 12) + 12) % 12;

export function noteName(pitchClass: number, notation: Notation): string {
  return (notation === "flat" ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP)[mod12(pitchClass)];
}

export function midiToNoteName(midi: number, notation: Notation): string {
  const octave = Math.floor(midi / 12) - 1;
  return `${noteName(midi, notation)}${octave}`;
}

export function chordSymbol(root: number, quality: ChordQuality, notation: Notation): string {
  return `${noteName(root, notation)}${QUALITY_SUFFIX[quality]}`;
}

export function chordPitchClasses(root: number, quality: ChordQuality): number[] {
  return QUALITY_INTERVALS[quality].map((interval) => mod12(root + interval));
}

export function voicedChord(root: number, quality: ChordQuality, octave = 4): number[] {
  const rootMidi = 12 * (octave + 1) + mod12(root);
  return QUALITY_INTERVALS[quality].map((interval) => rootMidi + interval);
}

export function modeScale(tonic: number, mode: ModeName): number[] {
  return MODE_INTERVALS[mode].map((interval) => mod12(tonic + interval));
}

export function diatonicQuality(mode: ModeName, degree: number, sevenths: boolean): ChordQuality {
  const index = Math.max(0, Math.min(6, degree));
  return sevenths ? SEVENTH_QUALITIES[mode][index] : TRIAD_QUALITIES[mode][index];
}

export function romanNumeral(degree: number, quality: ChordQuality, seventh = false): string {
  const romans = ["I", "II", "III", "IV", "V", "VI", "VII"];
  const isMinor = quality === "minor" || quality === "minor7" || quality === "diminished" || quality === "halfDiminished7";
  let numeral = isMinor ? romans[degree].toLowerCase() : romans[degree];
  if (quality === "diminished") numeral += "°";
  if (quality === "halfDiminished7") numeral += "ø";
  if (seventh || quality.endsWith("7")) numeral += "7";
  return numeral;
}

export function intervalFormula(quality: ChordQuality): string {
  const formulas: Record<ChordQuality, string> = {
    major: "1 · 3 · 5",
    minor: "1 · ♭3 · 5",
    diminished: "1 · ♭3 · ♭5",
    augmented: "1 · 3 · ♯5",
    dominant7: "1 · 3 · 5 · ♭7",
    major7: "1 · 3 · 5 · 7",
    minor7: "1 · ♭3 · 5 · ♭7",
    halfDiminished7: "1 · ♭3 · ♭5 · ♭7",
  };
  return formulas[quality];
}

export function qualityLabel(quality: ChordQuality): string {
  return QUALITY_LABEL[quality];
}

export function commonPitchClassCount(a: number[], b: number[]): number {
  const set = new Set(a.map(mod12));
  return b.reduce((count, value) => count + (set.has(mod12(value)) ? 1 : 0), 0);
}

export function nearestVoicing(previous: number[], targetPitchClasses: number[], center = 64): number[] {
  if (previous.length === 0) {
    return targetPitchClasses.map((pc, index) => 60 + pc + (index > 0 && pc < targetPitchClasses[0] ? 12 : 0));
  }

  const candidates = targetPitchClasses.map((pc) => {
    const notes: number[] = [];
    for (let octave = 2; octave <= 6; octave += 1) notes.push(12 * (octave + 1) + pc);
    return notes;
  });

  const result: number[] = [];
  for (let index = 0; index < candidates.length; index += 1) {
    const reference = previous[Math.min(index, previous.length - 1)] ?? center;
    const selected = candidates[index].reduce((best, note) =>
      Math.abs(note - reference) < Math.abs(best - reference) ? note : best,
    );
    result.push(selected);
  }

  return result.sort((a, b) => a - b);
}

export function semitoneDistance(a: number, b: number): number {
  const direct = Math.abs(mod12(a) - mod12(b));
  return Math.min(direct, 12 - direct);
}
