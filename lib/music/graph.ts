import type { Edge, MarkerType, Node } from "@xyflow/react";
import { MODE_INTERVALS } from "./constants";
import {
  chordPitchClasses,
  chordSymbol,
  commonPitchClassCount,
  diatonicQuality,
  mod12,
  noteName,
  romanNumeral,
  voicedChord,
} from "./theory";
import type {
  ChordDefinition,
  ChordGroup,
  GraphOptions,
  HarmonyEdge,
  HarmonyGraph,
  RelationType,
} from "./types";

const FUNCTION_GROUPS: ChordGroup[] = [
  "tonic",
  "predominant",
  "tonic",
  "predominant",
  "dominant",
  "tonic",
  "dominant",
];

const FUNCTION_LABELS = [
  "Tonic center",
  "Predominant motion",
  "Tonic prolongation",
  "Subdominant field",
  "Dominant pull",
  "Relative tonic",
  "Leading-tone tension",
];

const TENSION_LEVELS = [1, 3, 2, 3, 5, 1, 5];

const PATHWAYS: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
  [1, 4],
  [2, 5],
  [3, 0],
  [3, 1],
  [3, 4],
  [4, 0],
  [4, 5],
  [5, 1],
  [5, 3],
  [6, 0],
  [6, 2],
];

function chordId(root: number, quality: string, source: string) {
  return `${source}-${mod12(root)}-${quality}`;
}

function makeChord(params: Omit<ChordDefinition, "id" | "symbol" | "notes" | "pitchClasses"> & { notation: GraphOptions["notation"] }): ChordDefinition {
  const { notation, ...chord } = params;
  return {
    ...chord,
    id: chordId(chord.root, chord.quality, chord.source),
    symbol: chordSymbol(chord.root, chord.quality, notation),
    notes: voicedChord(chord.root, chord.quality, 4),
    pitchClasses: chordPitchClasses(chord.root, chord.quality),
  };
}

function addEdge(edges: HarmonyEdge[], source: string, target: string, relation: RelationType, label: string, strength: number) {
  if (source === target) return;
  if (edges.some((edge) => edge.source === source && edge.target === target && edge.relation === relation)) return;
  edges.push({ id: `${source}->${target}-${relation}`, source, target, relation, label, strength });
}

export function buildHarmonyGraph(options: GraphOptions): HarmonyGraph {
  const scale = MODE_INTERVALS[options.mode].map((interval) => mod12(options.tonic + interval));
  const useSevenths = options.showSevenths;

  const diatonic = scale.map((root, degree) => {
    const quality = diatonicQuality(options.mode, degree, useSevenths);
    return makeChord({
      notation: options.notation,
      root,
      quality,
      roman: romanNumeral(degree, quality, useSevenths),
      degree,
      group: FUNCTION_GROUPS[degree],
      source: "diatonic",
      description: `${FUNCTION_LABELS[degree]} in ${noteName(options.tonic, options.notation)} ${options.mode === "naturalMinor" ? "minor" : options.mode}.`,
      functionLabel: FUNCTION_LABELS[degree],
      tension: TENSION_LEVELS[degree],
    });
  });

  const chords: ChordDefinition[] = [...diatonic];
  const edges: HarmonyEdge[] = [];

  PATHWAYS.forEach(([from, to]) => {
    const relation: RelationType = from === 4 || from === 6 ? "dominant" : from === 0 && to === 5 ? "relative" : "diatonic";
    addEdge(edges, diatonic[from].id, diatonic[to].id, relation, relation === "dominant" ? "resolves" : "moves", relation === "dominant" ? 1 : 0.72);
  });

  if (options.showSecondaryDominants && options.density >= 2) {
    diatonic.slice(1).forEach((target, index) => {
      const targetDegree = index + 1;
      const root = mod12(target.root + 7);
      const chord = makeChord({
        notation: options.notation,
        root,
        quality: "dominant7",
        roman: `V7/${target.roman.replace("7", "")}`,
        degree: null,
        group: "chromatic",
        source: "secondary",
        description: `Secondary dominant that tonicizes ${target.symbol}.`,
        functionLabel: `Applied dominant of ${target.symbol}`,
        tension: 5,
      });
      if (!chords.some((item) => item.id === chord.id)) chords.push(chord);
      addEdge(edges, chord.id, target.id, "dominant", "V7 resolves", 1);
      if (targetDegree !== 4) addEdge(edges, diatonic[0].id, chord.id, "dominant", "tonicization", 0.65);
    });
  }

  if (options.showBorrowed && options.density >= 2) {
    const borrowedSpecs = options.mode === "major"
      ? [
          { offset: 3, quality: "major" as const, roman: "♭III", label: "Chromatic mediant" },
          { offset: 5, quality: "minor" as const, roman: "iv", label: "Minor subdominant" },
          { offset: 8, quality: "major" as const, roman: "♭VI", label: "Modal mixture" },
          { offset: 10, quality: "major" as const, roman: "♭VII", label: "Backdoor field" },
        ]
      : [
          { offset: 4, quality: "major" as const, roman: "IV", label: "Dorian lift" },
          { offset: 7, quality: "major" as const, roman: "V", label: "Harmonic-minor dominant" },
          { offset: 9, quality: "major" as const, roman: "VI", label: "Parallel-major color" },
          { offset: 11, quality: "diminished" as const, roman: "vii°", label: "Leading-tone pull" },
        ];

    borrowedSpecs.forEach((spec) => {
      const chord = makeChord({
        notation: options.notation,
        root: mod12(options.tonic + spec.offset),
        quality: spec.quality,
        roman: spec.roman,
        degree: null,
        group: "borrowed",
        source: "borrowed",
        description: `${spec.label}, borrowed from a parallel mode.`,
        functionLabel: spec.label,
        tension: spec.roman.includes("VII") || spec.roman.includes("vii") ? 4 : 3,
      });
      if (!chords.some((item) => item.id === chord.id)) chords.push(chord);
      addEdge(edges, diatonic[0].id, chord.id, "borrowed", "borrow", 0.55);
      addEdge(edges, chord.id, diatonic[0].id, "borrowed", "return", 0.7);
      if (spec.roman === "iv") addEdge(edges, chord.id, diatonic[4].id, "borrowed", "predominant", 0.78);
    });
  }

  if (options.density === 3) {
    const findEquivalent = (root: number, quality: ChordDefinition["quality"]) =>
      chords.find((item) => item.root === mod12(root) && item.quality === quality);

    const ensureGlobalChord = (root: number, quality: "major" | "minor" | "dominant7") => {
      const existing = findEquivalent(root, quality);
      if (existing) return existing;
      const chord = makeChord({
        notation: options.notation,
        root: mod12(root),
        quality,
        roman: quality === "dominant7" ? "V7→" : "Global",
        degree: null,
        group: "chromatic",
        source: "chromatic",
        description:
          quality === "dominant7"
            ? "Global dominant-seventh node in the circle-of-fifths resolution network."
            : "Global major/minor sonority for chromatic modulation and common-tone exploration.",
        functionLabel: quality === "dominant7" ? "Global dominant" : "Global tonal region",
        tension: quality === "dominant7" ? 5 : quality === "minor" ? 2 : 2,
      });
      chords.push(chord);
      return chord;
    };

    for (let root = 0; root < 12; root += 1) {
      ensureGlobalChord(root, "major");
      ensureGlobalChord(root, "minor");
      ensureGlobalChord(root, "dominant7");
    }

    for (let root = 0; root < 12; root += 1) {
      const major = ensureGlobalChord(root, "major");
      const minor = ensureGlobalChord(root, "minor");
      const dominant = ensureGlobalChord(root, "dominant7");
      const relativeMinor = ensureGlobalChord(root + 9, "minor");
      const fifthMajor = ensureGlobalChord(root + 7, "major");
      const resolutionMajor = ensureGlobalChord(root + 5, "major");
      const resolutionMinor = ensureGlobalChord(root + 5, "minor");

      addEdge(edges, major.id, minor.id, "borrowed", "parallel mode", 0.46);
      addEdge(edges, minor.id, major.id, "borrowed", "parallel mode", 0.46);
      addEdge(edges, major.id, relativeMinor.id, "relative", "relative minor", 0.62);
      addEdge(edges, relativeMinor.id, major.id, "relative", "relative major", 0.62);
      addEdge(edges, major.id, fifthMajor.id, "commonTone", "fifth axis", 0.34);
      addEdge(edges, dominant.id, resolutionMajor.id, "dominant", "resolves to major", 1);
      addEdge(edges, dominant.id, resolutionMinor.id, "dominant", "resolves to minor", 0.92);
    }
  }

  if (options.showCommonTone && options.density === 3) {
    for (let i = 0; i < chords.length; i += 1) {
      for (let j = i + 1; j < chords.length; j += 1) {
        if (edges.length > 180) break;
        const shared = commonPitchClassCount(chords[i].pitchClasses, chords[j].pitchClasses);
        if (shared >= 2 && !edges.some((edge) => edge.source === chords[i].id && edge.target === chords[j].id)) {
          addEdge(edges, chords[i].id, chords[j].id, "commonTone", `${shared} shared tones`, 0.3);
        }
      }
    }
  }

  return { chords, edges };
}

function positionForChord(chord: ChordDefinition, index: number, total: number, tonicId: string) {
  if (chord.id === tonicId) return { x: 0, y: 0 };

  let radius = 290;
  let phase = -Math.PI / 2;
  if (chord.source === "secondary") {
    radius = 510;
    phase = -Math.PI / 2 + 0.12;
  } else if (chord.source === "borrowed") {
    radius = 410;
    phase = Math.PI / 8;
  } else if (chord.source === "chromatic") {
    radius = chord.quality === "major" ? 560 : chord.quality === "minor" ? 670 : 790;
    phase = chord.quality === "major" ? 0 : chord.quality === "minor" ? Math.PI / 12 : Math.PI / 6;
  }

  const angle = phase + (index / Math.max(total, 1)) * Math.PI * 2;
  return {
    x: Math.round(Math.cos(angle) * radius),
    y: Math.round(Math.sin(angle) * radius),
  };
}

export interface ChordNodeData extends Record<string, unknown> {
  chord: ChordDefinition;
}

export function toReactFlowGraph(graph: HarmonyGraph): { nodes: Node<ChordNodeData>[]; edges: Edge[] } {
  const tonic = graph.chords.find((chord) => chord.degree === 0 && chord.source === "diatonic") ?? graph.chords[0];
  const bySource = new Map<string, ChordDefinition[]>();
  const groupKey = (chord: ChordDefinition) =>
    chord.source === "chromatic" ? `${chord.source}-${chord.quality}` : chord.source;

  graph.chords.forEach((chord) => {
    const key = groupKey(chord);
    const collection = bySource.get(key) ?? [];
    collection.push(chord);
    bySource.set(key, collection);
  });

  const nodes = graph.chords.map((chord) => {
    const siblings = bySource.get(groupKey(chord)) ?? [];
    const index = siblings.findIndex((item) => item.id === chord.id);
    return {
      id: chord.id,
      type: "chord",
      position: positionForChord(chord, index, siblings.length, tonic.id),
      data: { chord },
      draggable: true,
      selectable: true,
    } satisfies Node<ChordNodeData>;
  });

  const edgeStyles: Record<RelationType, { stroke: string; strokeWidth: number; strokeDasharray?: string }> = {
    diatonic: { stroke: "var(--edge-diatonic)", strokeWidth: 1.4 },
    dominant: { stroke: "var(--edge-dominant)", strokeWidth: 2.2 },
    relative: { stroke: "var(--edge-relative)", strokeWidth: 1.8 },
    borrowed: { stroke: "var(--edge-borrowed)", strokeWidth: 1.5, strokeDasharray: "7 5" },
    commonTone: { stroke: "var(--edge-common)", strokeWidth: 1.1, strokeDasharray: "3 6" },
  };

  const edges = graph.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    type: "smoothstep",
    animated: edge.relation === "dominant",
    markerEnd: {
      type: "arrowclosed" as MarkerType,
      color: edgeStyles[edge.relation].stroke,
      width: 14,
      height: 14,
    },
    style: edgeStyles[edge.relation],
    data: { relation: edge.relation, label: edge.label },
  } satisfies Edge));

  return { nodes, edges };
}
