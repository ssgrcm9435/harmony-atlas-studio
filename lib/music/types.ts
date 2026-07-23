export type Notation = "sharp" | "flat";
export type ModeName = "major" | "naturalMinor" | "dorian" | "mixolydian";

export type ChordQuality =
  | "major"
  | "minor"
  | "diminished"
  | "augmented"
  | "dominant7"
  | "major7"
  | "minor7"
  | "halfDiminished7";

export type ChordGroup = "tonic" | "predominant" | "dominant" | "borrowed" | "chromatic";
export type RelationType = "diatonic" | "dominant" | "relative" | "borrowed" | "commonTone";

export interface ChordDefinition {
  id: string;
  root: number;
  quality: ChordQuality;
  symbol: string;
  roman: string;
  degree: number | null;
  notes: number[];
  pitchClasses: number[];
  group: ChordGroup;
  source: "diatonic" | "secondary" | "borrowed" | "chromatic";
  description: string;
  functionLabel: string;
  tension: number;
}

export interface HarmonyEdge {
  id: string;
  source: string;
  target: string;
  relation: RelationType;
  label: string;
  strength: number;
}

export interface HarmonyGraph {
  chords: ChordDefinition[];
  edges: HarmonyEdge[];
}

export interface ProgressionChord {
  uid: string;
  chordId: string;
  symbol: string;
  notes: number[];
  beats: number;
}

export interface GraphOptions {
  tonic: number;
  mode: ModeName;
  notation: Notation;
  density: 1 | 2 | 3;
  showSevenths: boolean;
  showSecondaryDominants: boolean;
  showBorrowed: boolean;
  showCommonTone: boolean;
}
