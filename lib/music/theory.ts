import {
  MODE_DEFINITIONS,
  MODE_INTERVALS,
  NOTE_NAMES_FLAT,
  NOTE_NAMES_SHARP,
  QUALITY_INTERVALS,
  QUALITY_LABEL,
  QUALITY_SUFFIX,
} from "./constants";
import type { ChordComplexity, ChordQuality, ModeName, Notation } from "./types";

export const mod12 = (value: number) => ((value % 12) + 12) % 12;

export function noteName(pitchClass: number, notation: Notation): string {
  return (notation === "flat" ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP)[mod12(pitchClass)];
}

export function midiToNoteName(midi: number, notation: Notation): string {
  const octave = Math.floor(midi / 12) - 1;
  return `${noteName(midi, notation)}${octave}`;
}

export function chordSymbol(root: number, quality: ChordQuality, notation: Notation): string {
  if (quality === "italianAug6" || quality === "frenchAug6" || quality === "germanAug6") {
    return QUALITY_SUFFIX[quality];
  }
  return `${noteName(root, notation)}${QUALITY_SUFFIX[quality]}`;
}

export function chordPitchClasses(root: number, quality: ChordQuality, intervals?: number[]): number[] {
  return (intervals ?? QUALITY_INTERVALS[quality]).map((interval) => mod12(root + interval));
}

export function voicedChord(root: number, quality: ChordQuality, octave = 4, intervals?: number[]): number[] {
  const source = intervals ?? QUALITY_INTERVALS[quality];
  const rootMidi = 12 * (octave + 1) + mod12(root);
  const voiced: number[] = [];
  source.forEach((interval, index) => {
    let note = rootMidi + interval;
    if (source.length >= 6 && index >= 3) note += 12;
    if (source.length >= 5 && index === 0) note -= 12;
    voiced.push(note);
  });
  return voiced;
}

export function modeScale(tonic: number, mode: ModeName): number[] {
  return MODE_INTERVALS[mode].map((interval) => mod12(tonic + interval));
}

const QUALITY_BY_INTERVALS = new Map<string, ChordQuality>([
  ["0,4,7", "major"],
  ["0,3,7", "minor"],
  ["0,3,6", "diminished"],
  ["0,4,8", "augmented"],
  ["0,4,7,11", "major7"],
  ["0,4,7,10", "dominant7"],
  ["0,3,7,10", "minor7"],
  ["0,3,6,10", "halfDiminished7"],
  ["0,3,6,9", "diminished7"],
  ["0,3,7,11", "minorMajor7"],
  ["0,4,8,11", "augmentedMajor7"],
  ["0,4,8,10", "augmented7"],
  ["0,4,6,10", "dominant7Flat5"],
  ["0,4,6,11", "major7Flat5"],
  ["0,3,8,10", "minor7Sharp5"],
  ["0,3,6,11", "diminishedMajor7"],
]);

export function detectChordQuality(intervals: number[], fallback: ChordQuality = "custom"): ChordQuality {
  const normalized = [...new Set(intervals.map(mod12))].sort((a, b) => a - b);
  return QUALITY_BY_INTERVALS.get(normalized.join(",")) ?? fallback;
}

function stackScaleDegrees(mode: ModeName, degree: number, count: number): number[] {
  const scale = MODE_INTERVALS[mode];
  const rootAbsolute = scale[degree];
  const result: number[] = [];
  for (let index = 0; index < count; index += 1) {
    const scaleIndex = degree + index * 2;
    const octave = Math.floor(scaleIndex / scale.length) * 12;
    result.push(scale[scaleIndex % scale.length] + octave - rootAbsolute);
  }
  return result;
}

export interface ScaleChordResult {
  quality: ChordQuality;
  intervals: number[];
  symbolSuffixOverride?: string;
  formula: string;
  extensions: string[];
}

const DEGREE_NAMES: Record<number, string> = {
  0: "1",
  1: "♭2",
  2: "2",
  3: "♭3",
  4: "3",
  5: "4",
  6: "♯4/♭5",
  7: "5",
  8: "♭6",
  9: "6",
  10: "♭7",
  11: "7",
};

export function intervalsToFormula(intervals: number[]): string {
  return intervals.map((interval, index) => {
    const pc = mod12(interval);
    if (index === 0) return "1";
    if (index === 1) return pc === 3 ? "♭3" : pc === 4 ? "3" : DEGREE_NAMES[pc] ?? String(pc);
    if (index === 2) return pc === 6 ? "♭5" : pc === 7 ? "5" : pc === 8 ? "♯5" : DEGREE_NAMES[pc] ?? String(pc);
    if (index === 3) return pc === 9 ? "𝄫7" : pc === 10 ? "♭7" : pc === 11 ? "7" : DEGREE_NAMES[pc] ?? String(pc);
    if (index === 4) return pc === 1 ? "♭9" : pc === 2 ? "9" : pc === 3 ? "♯9" : DEGREE_NAMES[pc] ?? String(pc);
    if (index === 5) return pc === 4 ? "♭11" : pc === 5 ? "11" : pc === 6 ? "♯11" : DEGREE_NAMES[pc] ?? String(pc);
    if (index === 6) return pc === 8 ? "♭13" : pc === 9 ? "13" : pc === 10 ? "♯13" : DEGREE_NAMES[pc] ?? String(pc);
    return DEGREE_NAMES[pc] ?? String(pc);
  }).join(" · ");
}

export function scaleChord(mode: ModeName, degree: number, complexity: ChordComplexity): ScaleChordResult {
  const count = complexity === "triads" ? 3 : complexity === "sevenths" ? 4 : 7;
  const intervals = stackScaleDegrees(mode, degree, count);
  const baseIntervals = intervals.slice(0, complexity === "triads" ? 3 : 4).map(mod12);
  let quality = detectChordQuality(baseIntervals, complexity === "triads" ? "custom" : "custom");
  const extensions: string[] = [];

  if (complexity === "extended") {
    const extensionFormula = intervalsToFormula(intervals).split(" · ").slice(4);
    extensions.push(...extensionFormula);
    const standardExtensions = extensionFormula.join(",");
    if (standardExtensions === "9,11,13") {
      if (quality === "major7") quality = "major13";
      else if (quality === "minor7") quality = "minor13";
      else if (quality === "dominant7") quality = "dominant13";
    }
  }

  return {
    quality,
    intervals,
    formula: intervalsToFormula(intervals),
    extensions,
  };
}

const DEGREE_ROMANS = ["I", "II", "III", "IV", "V", "VI", "VII"];
const ALTERATION_PREFIX: Record<number, string> = {
  0: "",
  1: "♭",
  2: "",
  3: "♭",
  4: "",
  5: "",
  6: "♯",
  7: "",
  8: "♭",
  9: "",
  10: "♭",
  11: "",
};
const NATURAL_DEGREE_BY_PC: Record<number, number> = { 0: 0, 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 5, 9: 5, 10: 6, 11: 6 };

export function romanNumeralForMode(mode: ModeName, degree: number, quality: ChordQuality): string {
  const interval = MODE_INTERVALS[mode][degree];
  const naturalDegree = NATURAL_DEGREE_BY_PC[interval];
  let numeral = DEGREE_ROMANS[naturalDegree];
  const lower = ["minor", "minor7", "minor9", "minor11", "minor13", "minorMajor7", "diminished", "diminished7", "halfDiminished7", "diminishedMajor7"].includes(quality);
  if (lower) numeral = numeral.toLowerCase();
  let prefix = ALTERATION_PREFIX[interval] ?? "";
  if (interval === 6 && naturalDegree === 3) prefix = "♯";
  let suffix = "";
  if (quality === "diminished") suffix = "°";
  if (quality === "diminished7") suffix = "°7";
  if (quality === "halfDiminished7") suffix = "ø7";
  if (["major7", "minor7", "dominant7", "minorMajor7", "augmentedMajor7", "augmented7", "dominant7Flat5", "dominant7Sharp5", "major7Flat5", "minor7Sharp5", "diminishedMajor7"].includes(quality) && !suffix) suffix = "7";
  if (["major13", "minor13", "dominant13"].includes(quality)) suffix = "13";
  return `${prefix}${numeral}${suffix}`;
}

export function intervalFormula(quality: ChordQuality): string {
  return intervalsToFormula(QUALITY_INTERVALS[quality]);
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

export function compatibleScalesForChord(root: number, quality: ChordQuality, notation: Notation): string[] {
  const name = noteName(root, notation);
  const map: Partial<Record<ChordQuality, string[]>> = {
    major: [`${name} Ionian`, `${name} Lydian`, `${name} major pentatonic`],
    major7: [`${name} Ionian`, `${name} Lydian`],
    major9: [`${name} Ionian`, `${name} Lydian`],
    major11: [`${name} Lydian`, `${name} Ionian`],
    major13: [`${name} Ionian`, `${name} Lydian`],
    minor: [`${name} Dorian`, `${name} Aeolian`, `${name} minor pentatonic`],
    minor7: [`${name} Dorian`, `${name} Aeolian`, `${name} Phrygian`],
    minor9: [`${name} Dorian`, `${name} Aeolian`],
    minor11: [`${name} Dorian`, `${name} Aeolian`],
    minor13: [`${name} Dorian`, `${name} melodic minor`],
    dominant7: [`${name} Mixolydian`, `${name} Lydian dominant`, `${name} altered`, `${name} half-whole diminished`],
    dominant9: [`${name} Mixolydian`, `${name} Lydian dominant`],
    dominant11: [`${name} Mixolydian`, `${name} Dorian b2`],
    dominant13: [`${name} Mixolydian`, `${name} Lydian dominant`],
    halfDiminished7: [`${name} Locrian`, `${name} Locrian ♮2`],
    diminished7: [`${name} whole-half diminished`],
    augmented: [`${name} whole-tone`, `${name} augmented scale`],
    augmented7: [`${name} whole-tone`, `${name} altered`],
    dominant7Flat5: [`${name} whole-tone`, `${name} Lydian dominant`],
    dominant7Sharp5: [`${name} whole-tone`, `${name} altered`],
    sus2: [`${name} major pentatonic`, `${name} Mixolydian`],
    sus4: [`${name} Mixolydian`, `${name} Dorian`],
  };
  return map[quality] ?? [`${name} chromatic collection`, `${name} chord-tone approach`];
}

export function aliasesForChord(root: number, quality: ChordQuality, notation: Notation): string[] {
  const symbol = chordSymbol(root, quality, notation);
  const ascii = symbol
    .replaceAll("♯", "#")
    .replaceAll("♭", "b")
    .replaceAll("°", "dim")
    .replaceAll("ø", "m7b5");
  const aliases = new Set([symbol, ascii]);
  if (quality === "major") aliases.add(`${noteName(root, notation)} major`);
  if (quality === "minor") aliases.add(`${noteName(root, notation)} minor`);
  if (quality === "halfDiminished7") aliases.add(`${noteName(root, notation)}m7♭5`);
  return [...aliases];
}

export function modeContextLabel(tonic: number, mode: ModeName, notation: Notation): string {
  return `${noteName(tonic, notation)} ${MODE_DEFINITIONS[mode].shortLabel}`;
}
