import { describe, expect, it } from "vitest";
import { buildHarmonyGraph } from "@/lib/music/graph";
import { chordPitchClasses, chordSymbol, commonPitchClassCount, mod12 } from "@/lib/music/theory";

const baseOptions = {
  tonic: 0,
  mode: "major" as const,
  notation: "sharp" as const,
  density: 2 as const,
  showSevenths: false,
  showSecondaryDominants: true,
  showBorrowed: true,
  showCommonTone: false,
};

describe("music theory engine", () => {
  it("normalizes pitch classes", () => {
    expect(mod12(-1)).toBe(11);
    expect(mod12(13)).toBe(1);
  });

  it("builds a C major triad", () => {
    expect(chordPitchClasses(0, "major")).toEqual([0, 4, 7]);
    expect(chordSymbol(0, "major7", "sharp")).toBe("Cmaj7");
  });

  it("counts common tones", () => {
    expect(commonPitchClassCount([0, 4, 7], [9, 0, 4])).toBe(2);
  });

  it("generates diatonic, applied-dominant, and borrowed harmony", () => {
    const graph = buildHarmonyGraph(baseOptions);
    expect(graph.chords.filter((chord) => chord.source === "diatonic")).toHaveLength(7);
    expect(graph.chords.some((chord) => chord.roman.startsWith("V7/"))).toBe(true);
    expect(graph.chords.some((chord) => chord.source === "borrowed")).toBe(true);
    expect(graph.edges.some((edge) => edge.relation === "dominant")).toBe(true);
  });
});
