import type { ChordQuality, ModeName } from "./types";

export const NOTE_NAMES_SHARP = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
export const NOTE_NAMES_FLAT = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];

export const MODE_LABELS: Record<ModeName, string> = {
  major: "Major",
  naturalMinor: "Natural minor",
  dorian: "Dorian",
  mixolydian: "Mixolydian",
};

export const MODE_INTERVALS: Record<ModeName, number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  naturalMinor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
};

export const TRIAD_QUALITIES: Record<ModeName, ChordQuality[]> = {
  major: ["major", "minor", "minor", "major", "major", "minor", "diminished"],
  naturalMinor: ["minor", "diminished", "major", "minor", "minor", "major", "major"],
  dorian: ["minor", "minor", "major", "major", "minor", "diminished", "major"],
  mixolydian: ["major", "minor", "diminished", "major", "minor", "minor", "major"],
};

export const SEVENTH_QUALITIES: Record<ModeName, ChordQuality[]> = {
  major: ["major7", "minor7", "minor7", "major7", "dominant7", "minor7", "halfDiminished7"],
  naturalMinor: ["minor7", "halfDiminished7", "major7", "minor7", "minor7", "major7", "dominant7"],
  dorian: ["minor7", "minor7", "major7", "dominant7", "minor7", "halfDiminished7", "major7"],
  mixolydian: ["dominant7", "minor7", "halfDiminished7", "major7", "minor7", "minor7", "major7"],
};

export const QUALITY_INTERVALS: Record<ChordQuality, number[]> = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  diminished: [0, 3, 6],
  augmented: [0, 4, 8],
  dominant7: [0, 4, 7, 10],
  major7: [0, 4, 7, 11],
  minor7: [0, 3, 7, 10],
  halfDiminished7: [0, 3, 6, 10],
};

export const QUALITY_SUFFIX: Record<ChordQuality, string> = {
  major: "",
  minor: "m",
  diminished: "°",
  augmented: "+",
  dominant7: "7",
  major7: "maj7",
  minor7: "m7",
  halfDiminished7: "ø7",
};

export const QUALITY_LABEL: Record<ChordQuality, string> = {
  major: "Major triad",
  minor: "Minor triad",
  diminished: "Diminished triad",
  augmented: "Augmented triad",
  dominant7: "Dominant seventh",
  major7: "Major seventh",
  minor7: "Minor seventh",
  halfDiminished7: "Half-diminished seventh",
};
