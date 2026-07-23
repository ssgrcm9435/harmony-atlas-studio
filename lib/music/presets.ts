import type { ModeName } from "./types";

export interface HarmonyPreset {
  id: string;
  name: string;
  description: string;
  tonic: number;
  mode: ModeName;
  symbols: Array<{ root: number; quality: "major" | "minor" | "dominant7" | "major7" | "minor7" }>;
}

export const HARMONY_PRESETS: HarmonyPreset[] = [
  {
    id: "pop-axis",
    name: "Pop axis",
    description: "I–V–vi–IV, the modern pop foundation.",
    tonic: 0,
    mode: "major",
    symbols: [
      { root: 0, quality: "major" },
      { root: 7, quality: "major" },
      { root: 9, quality: "minor" },
      { root: 5, quality: "major" },
    ],
  },
  {
    id: "classical-circle",
    name: "Circle sequence",
    description: "vi–ii–V–I with strong dominant gravity.",
    tonic: 0,
    mode: "major",
    symbols: [
      { root: 9, quality: "minor7" },
      { root: 2, quality: "minor7" },
      { root: 7, quality: "dominant7" },
      { root: 0, quality: "major7" },
    ],
  },
  {
    id: "neo-soul",
    name: "Neo-soul color",
    description: "Imaj7–III7–vi7–iv, diatonic warmth plus mixture.",
    tonic: 0,
    mode: "major",
    symbols: [
      { root: 0, quality: "major7" },
      { root: 4, quality: "dominant7" },
      { root: 9, quality: "minor7" },
      { root: 5, quality: "minor" },
    ],
  },
  {
    id: "cinematic-minor",
    name: "Cinematic minor",
    description: "i–♭VI–♭III–♭VII, broad modal movement.",
    tonic: 9,
    mode: "naturalMinor",
    symbols: [
      { root: 9, quality: "minor" },
      { root: 5, quality: "major" },
      { root: 0, quality: "major" },
      { root: 7, quality: "major" },
    ],
  },
];
