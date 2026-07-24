import type { ChordQuality, ModeName } from "./types";

export interface HarmonyPreset {
  id: string;
  name: string;
  description: string;
  tonic: number;
  mode: ModeName;
  symbols: Array<{ root: number; quality: ChordQuality }>;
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
    description: "Imaj7–III7–vi7–iv, applied dominant plus mixture.",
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
  {
    id: "tritone-turnaround",
    name: "Tritone turnaround",
    description: "iii–VI7–ii–subV7–I, jazz chromatic cadence.",
    tonic: 0,
    mode: "major",
    symbols: [
      { root: 4, quality: "minor7" },
      { root: 9, quality: "dominant7" },
      { root: 2, quality: "minor7" },
      { root: 1, quality: "dominant7" },
      { root: 0, quality: "major7" },
    ],
  },
  {
    id: "classical-chromatic",
    name: "Classical chromatic",
    description: "i–N6–Ger+6–V7–i dramatic minor-key motion.",
    tonic: 0,
    mode: "harmonicMinor",
    symbols: [
      { root: 0, quality: "minor" },
      { root: 1, quality: "major" },
      { root: 8, quality: "germanAug6" },
      { root: 7, quality: "dominant7" },
      { root: 0, quality: "minor" },
    ],
  },
];
