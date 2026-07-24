export type Notation = "sharp" | "flat";

export type ModeName =
  | "major"
  | "naturalMinor"
  | "harmonicMinor"
  | "melodicMinor"
  | "dorian"
  | "phrygian"
  | "lydian"
  | "mixolydian"
  | "locrian"
  | "harmonicMajor"
  | "doubleHarmonic"
  | "neapolitanMinor";

export type ChordComplexity = "triads" | "sevenths" | "extended";
export type AtlasView = "functional" | "universe";

export type ChordQuality =
  | "power"
  | "sus2"
  | "sus4"
  | "major"
  | "minor"
  | "diminished"
  | "augmented"
  | "dominant7"
  | "major7"
  | "minor7"
  | "diminished7"
  | "halfDiminished7"
  | "minorMajor7"
  | "augmentedMajor7"
  | "augmented7"
  | "major6"
  | "minor6"
  | "add9"
  | "minorAdd9"
  | "major9"
  | "minor9"
  | "dominant9"
  | "major11"
  | "minor11"
  | "dominant11"
  | "major13"
  | "minor13"
  | "dominant13"
  | "dominant7Flat5"
  | "dominant7Sharp5"
  | "major7Flat5"
  | "minor7Sharp5"
  | "diminishedMajor7"
  | "dominant7Sus4"
  | "italianAug6"
  | "frenchAug6"
  | "germanAug6"
  | "custom";

export type ChordGroup =
  | "tonic"
  | "predominant"
  | "dominant"
  | "borrowed"
  | "chromatic"
  | "substitute"
  | "classical";

export type RelationType =
  | "diatonic"
  | "dominant"
  | "relative"
  | "borrowed"
  | "commonTone"
  | "diminished"
  | "substitution"
  | "chromaticMediant"
  | "classical"
  | "modulation";

export interface ChordDefinition {
  id: string;
  root: number;
  quality: ChordQuality;
  symbol: string;
  roman: string;
  degree: number | null;
  intervals: number[];
  formula: string;
  notes: number[];
  pitchClasses: number[];
  group: ChordGroup;
  source: "diatonic" | "secondary" | "borrowed" | "chromatic" | "substitute" | "classical" | "universe";
  description: string;
  functionLabel: string;
  tension: number;
  aliases: string[];
  compatibleScales: string[];
  extensions: string[];
  contextLabel?: string;
  contextTonic?: number;
  depth?: number;
  position?: { x: number; y: number };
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
  statistics: {
    chordCount: number;
    edgeCount: number;
    contextCount: number;
  };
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
  view: AtlasView;
  universeDepth: 1 | 2 | 3;
  complexity: ChordComplexity;
  showSecondaryDominants: boolean;
  showBorrowed: boolean;
  showCommonTone: boolean;
  showDiminished: boolean;
  showSubstitutions: boolean;
  showChromaticMediants: boolean;
  showClassicalHarmony: boolean;
}
