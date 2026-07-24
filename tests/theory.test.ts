import { describe, expect, it } from "vitest";
import { buildHarmonyGraph } from "@/lib/music/graph";
import {
  chordPitchClasses,
  chordSymbol,
  commonPitchClassCount,
  detectChordQuality,
  mod12,
  scaleChord,
} from "@/lib/music/theory";
import type { GraphOptions } from "@/lib/music/types";

const baseOptions: GraphOptions = {
  tonic: 0,
  mode: "major",
  notation: "sharp",
  density: 2,
  view: "functional",
  universeDepth: 2,
  complexity: "sevenths",
  showSecondaryDominants: true,
  showBorrowed: true,
  showCommonTone: false,
  showDiminished: true,
  showSubstitutions: true,
  showChromaticMediants: true,
  showClassicalHarmony: true,
};

describe("advanced music theory engine", () => {
  it("normalizes pitch classes", () => {
    expect(mod12(-1)).toBe(11);
    expect(mod12(13)).toBe(1);
  });

  it("builds standard and altered chord spellings", () => {
    expect(chordPitchClasses(0, "major")).toEqual([0, 4, 7]);
    expect(chordSymbol(0, "major7", "sharp")).toBe("Cmaj7");
    expect(detectChordQuality([0, 3, 6, 9])).toBe("diminished7");
  });

  it("derives chords from scale structure", () => {
    expect(scaleChord("major", 4, "sevenths").quality).toBe("dominant7");
    expect(scaleChord("harmonicMinor", 6, "sevenths").quality).toBe("diminished7");
    expect(scaleChord("major", 0, "extended").quality).toBe("major13");
  });

  it("counts common tones", () => {
    expect(commonPitchClassCount([0, 4, 7], [9, 0, 4])).toBe(2);
  });

  it("generates advanced functional harmony", () => {
    const graph = buildHarmonyGraph(baseOptions);
    expect(graph.chords.filter((chord) => chord.source === "diatonic")).toHaveLength(7);
    expect(graph.chords.some((chord) => chord.roman.startsWith("V7/"))).toBe(true);
    expect(graph.chords.some((chord) => chord.source === "borrowed")).toBe(true);
    expect(graph.chords.some((chord) => chord.functionLabel.includes("Tritone"))).toBe(true);
    expect(graph.chords.some((chord) => chord.roman === "N6 / ♭II6")).toBe(true);
    expect(graph.edges.some((edge) => edge.relation === "dominant")).toBe(true);
  });

  it("builds a recursive contextual harmony universe", () => {
    const graph = buildHarmonyGraph({ ...baseOptions, view: "universe", universeDepth: 3, density: 3 });
    expect(graph.statistics.contextCount).toBeGreaterThan(6);
    expect(graph.chords.length).toBeGreaterThan(60);
    expect(graph.edges.some((edge) => edge.relation === "modulation")).toBe(true);
    expect(new Set(graph.chords.map((chord) => chord.contextLabel)).size).toBeGreaterThan(6);
  });
});
