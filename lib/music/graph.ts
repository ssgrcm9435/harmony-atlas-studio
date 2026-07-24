import type { Edge, MarkerType, Node } from "@xyflow/react";
import { MODE_DEFINITIONS, MODE_INTERVALS, QUALITY_INTERVALS } from "./constants";
import {
  aliasesForChord,
  chordPitchClasses,
  chordSymbol,
  commonPitchClassCount,
  compatibleScalesForChord,
  intervalsToFormula,
  modeContextLabel,
  mod12,
  noteName,
  romanNumeralForMode,
  scaleChord,
  voicedChord,
} from "./theory";
import type {
  ChordDefinition,
  ChordGroup,
  ChordQuality,
  GraphOptions,
  HarmonyEdge,
  HarmonyGraph,
  ModeName,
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
  "Supertonic / predominant",
  "Mediant / tonic prolongation",
  "Subdominant field",
  "Dominant field",
  "Submediant / relative region",
  "Leading-tone or subtonic field",
];

const TENSION_LEVELS = [1, 3, 2, 3, 5, 2, 5];

const PATHWAYS: Array<[number, number, RelationType, string, number]> = [
  [0, 1, "diatonic", "opens toward predominant", 0.62],
  [0, 2, "diatonic", "tonic prolongation", 0.55],
  [0, 3, "diatonic", "moves to subdominant", 0.72],
  [0, 4, "diatonic", "moves to dominant", 0.8],
  [0, 5, "relative", "relative region", 0.72],
  [1, 4, "diatonic", "predominant to dominant", 0.9],
  [1, 6, "diatonic", "intensifies", 0.58],
  [2, 5, "diatonic", "mediant motion", 0.58],
  [3, 0, "diatonic", "plagal return", 0.78],
  [3, 1, "diatonic", "predominant expansion", 0.62],
  [3, 4, "diatonic", "subdominant to dominant", 0.9],
  [4, 0, "dominant", "authentic resolution", 1],
  [4, 5, "diatonic", "deceptive resolution", 0.82],
  [5, 1, "diatonic", "circle motion", 0.72],
  [5, 3, "diatonic", "relative to subdominant", 0.62],
  [6, 0, "dominant", "leading-tone resolution", 0.96],
  [6, 2, "diatonic", "leading-tone diversion", 0.55],
];

interface MakeChordParams {
  id?: string;
  root: number;
  quality: ChordQuality;
  notation: GraphOptions["notation"];
  roman: string;
  degree: number | null;
  group: ChordGroup;
  source: ChordDefinition["source"];
  description: string;
  functionLabel: string;
  tension: number;
  intervals?: number[];
  formula?: string;
  symbolOverride?: string;
  aliases?: string[];
  compatibleScales?: string[];
  extensions?: string[];
  contextLabel?: string;
  contextTonic?: number;
  depth?: number;
  position?: { x: number; y: number };
}

function canonicalChordId(root: number, quality: string, source: string) {
  return `${source}-${mod12(root)}-${quality}`;
}

function makeChord(params: MakeChordParams): ChordDefinition {
  const intervals = params.intervals ?? QUALITY_INTERVALS[params.quality];
  const symbol = params.symbolOverride ?? chordSymbol(params.root, params.quality, params.notation);
  return {
    id: params.id ?? canonicalChordId(params.root, params.quality, params.source),
    root: mod12(params.root),
    quality: params.quality,
    symbol,
    roman: params.roman,
    degree: params.degree,
    intervals,
    formula: params.formula ?? intervalsToFormula(intervals),
    notes: voicedChord(params.root, params.quality, 4, intervals),
    pitchClasses: chordPitchClasses(params.root, params.quality, intervals),
    group: params.group,
    source: params.source,
    description: params.description,
    functionLabel: params.functionLabel,
    tension: params.tension,
    aliases: params.aliases ?? aliasesForChord(params.root, params.quality, params.notation),
    compatibleScales: params.compatibleScales ?? compatibleScalesForChord(params.root, params.quality, params.notation),
    extensions: params.extensions ?? [],
    contextLabel: params.contextLabel,
    contextTonic: params.contextTonic,
    depth: params.depth,
    position: params.position,
  };
}

function addChordUnique(chords: ChordDefinition[], chord: ChordDefinition, contextual = false): ChordDefinition {
  if (contextual) {
    chords.push(chord);
    return chord;
  }
  const existing = chords.find((item) => item.root === chord.root && item.quality === chord.quality && item.source === chord.source);
  if (existing) return existing;
  chords.push(chord);
  return chord;
}

function addEdge(
  edges: HarmonyEdge[],
  source: string,
  target: string,
  relation: RelationType,
  label: string,
  strength: number,
) {
  if (source === target) return;
  if (edges.some((edge) => edge.source === source && edge.target === target && edge.relation === relation)) return;
  edges.push({ id: `${source}->${target}-${relation}`, source, target, relation, label, strength });
}

function baseTriadQualityForMode(mode: ModeName): ChordQuality {
  const tonic = scaleChord(mode, 0, "triads").quality;
  if (tonic === "custom") return MODE_DEFINITIONS[mode].family === "minor" ? "minor" : "major";
  return tonic;
}

function buildDiatonic(options: GraphOptions): ChordDefinition[] {
  const scale = MODE_INTERVALS[options.mode].map((interval) => mod12(options.tonic + interval));
  return scale.map((root, degree) => {
    const result = scaleChord(options.mode, degree, options.complexity);
    let symbolOverride: string | undefined;
    if (options.complexity === "extended" && !["major13", "minor13", "dominant13"].includes(result.quality)) {
      const base = chordSymbol(root, result.quality, options.notation);
      symbolOverride = result.extensions.length ? `${base}(${result.extensions.join(",")})` : base;
    }
    return makeChord({
      notation: options.notation,
      root,
      quality: result.quality,
      roman: romanNumeralForMode(options.mode, degree, result.quality),
      degree,
      group: FUNCTION_GROUPS[degree],
      source: "diatonic",
      description: `${FUNCTION_LABELS[degree]} in ${modeContextLabel(options.tonic, options.mode, options.notation)}. ${MODE_DEFINITIONS[options.mode].description}`,
      functionLabel: FUNCTION_LABELS[degree],
      tension: TENSION_LEVELS[degree],
      intervals: result.intervals,
      formula: result.formula,
      symbolOverride,
      extensions: result.extensions,
      contextLabel: modeContextLabel(options.tonic, options.mode, options.notation),
      contextTonic: options.tonic,
    });
  });
}

function addSecondaryDominants(
  options: GraphOptions,
  chords: ChordDefinition[],
  edges: HarmonyEdge[],
  diatonic: ChordDefinition[],
) {
  diatonic.forEach((target, degree) => {
    if (degree === 0) return;
    const root = mod12(target.root + 7);
    const chord = addChordUnique(chords, makeChord({
      notation: options.notation,
      root,
      quality: "dominant7",
      roman: `V7/${target.roman.replace(/13|7/g, "")}`,
      degree: null,
      group: "chromatic",
      source: "secondary",
      description: `Applied dominant that temporarily tonicizes ${target.symbol}. Its third and seventh create directed semitone motion into the target chord.`,
      functionLabel: `Secondary dominant of ${target.symbol}`,
      tension: 5,
      contextLabel: modeContextLabel(options.tonic, options.mode, options.notation),
      contextTonic: options.tonic,
    }));
    addEdge(edges, chord.id, target.id, "dominant", "applied V7 resolution", 1);
    addEdge(edges, diatonic[0].id, chord.id, "dominant", "tonicization", 0.62);
  });
}

function addDiminishedNetwork(
  options: GraphOptions,
  chords: ChordDefinition[],
  edges: HarmonyEdge[],
  diatonic: ChordDefinition[],
) {
  diatonic.forEach((target, degree) => {
    const root = mod12(target.root - 1);
    const chord = addChordUnique(chords, makeChord({
      notation: options.notation,
      root,
      quality: "diminished7",
      roman: `vii°7/${target.roman.replace(/13|7/g, "")}`,
      degree: null,
      group: "dominant",
      source: "chromatic",
      description: `Leading-tone diminished seventh of ${target.symbol}. Every note can be reinterpreted enharmonically, making this a powerful modulation hinge.`,
      functionLabel: `Diminished approach to ${target.symbol}`,
      tension: 5,
      contextLabel: modeContextLabel(options.tonic, options.mode, options.notation),
      contextTonic: options.tonic,
    }));
    addEdge(edges, chord.id, target.id, "diminished", "leading-tone resolution", 0.98);
    if (degree === 0) addEdge(edges, diatonic[0].id, chord.id, "diminished", "common-tone tension", 0.68);
  });

  const commonTone = addChordUnique(chords, makeChord({
    notation: options.notation,
    root: options.tonic,
    quality: "diminished7",
    roman: "ct°7",
    degree: null,
    group: "chromatic",
    source: "chromatic",
    description: "Common-tone diminished seventh surrounding the tonic. The tonic pitch remains fixed while the other voices decorate chromatically.",
    functionLabel: "Common-tone diminished embellishment",
    tension: 4,
    contextLabel: modeContextLabel(options.tonic, options.mode, options.notation),
    contextTonic: options.tonic,
  }));
  addEdge(edges, diatonic[0].id, commonTone.id, "diminished", "common-tone expansion", 0.7);
  addEdge(edges, commonTone.id, diatonic[0].id, "diminished", "returns to tonic", 0.88);
}

function addBorrowedHarmony(
  options: GraphOptions,
  chords: ChordDefinition[],
  edges: HarmonyEdge[],
  diatonic: ChordDefinition[],
) {
  const family = MODE_DEFINITIONS[options.mode].family;
  const specs = family === "major"
    ? [
        { offset: 3, quality: "major" as const, roman: "♭III", label: "Borrowed chromatic mediant", target: 5 },
        { offset: 5, quality: "minor" as const, roman: "iv", label: "Minor subdominant", target: 0 },
        { offset: 8, quality: "major" as const, roman: "♭VI", label: "Borrowed submediant", target: 4 },
        { offset: 10, quality: "major" as const, roman: "♭VII", label: "Modal subtonic", target: 0 },
        { offset: 3, quality: "minor" as const, roman: "♭iii", label: "Dark mediant mixture", target: 3 },
      ]
    : [
        { offset: 4, quality: "major" as const, roman: "IV", label: "Dorian subdominant", target: 0 },
        { offset: 7, quality: "major" as const, roman: "V", label: "Raised-third dominant", target: 0 },
        { offset: 9, quality: "minor" as const, roman: "vi", label: "Parallel-major mixture", target: 3 },
        { offset: 11, quality: "diminished" as const, roman: "vii°", label: "Leading-tone chord", target: 0 },
        { offset: 2, quality: "major" as const, roman: "II", label: "Bright Dorian mixture", target: 4 },
      ];

  specs.forEach((spec) => {
    const chord = addChordUnique(chords, makeChord({
      notation: options.notation,
      root: mod12(options.tonic + spec.offset),
      quality: spec.quality,
      roman: spec.roman,
      degree: null,
      group: "borrowed",
      source: "borrowed",
      description: `${spec.label}, imported from a parallel mode or closely related modal collection.`,
      functionLabel: spec.label,
      tension: spec.quality === "diminished" ? 5 : 3,
      contextLabel: modeContextLabel(options.tonic, options.mode, options.notation),
      contextTonic: options.tonic,
    }));
    addEdge(edges, diatonic[0].id, chord.id, "borrowed", "modal mixture", 0.58);
    addEdge(edges, chord.id, diatonic[spec.target]?.id ?? diatonic[0].id, "borrowed", "mixture resolution", 0.76);
  });
}

function addSubstitutions(
  options: GraphOptions,
  chords: ChordDefinition[],
  edges: HarmonyEdge[],
  diatonic: ChordDefinition[],
) {
  const tonic = diatonic[0];
  const tritone = addChordUnique(chords, makeChord({
    notation: options.notation,
    root: mod12(options.tonic + 1),
    quality: "dominant7",
    roman: "subV7/I",
    degree: null,
    group: "substitute",
    source: "substitute",
    description: "Tritone substitute for V7. It preserves the dominant tritone while the bass resolves downward by semitone into the tonic.",
    functionLabel: "Tritone-substitute dominant",
    tension: 5,
    contextLabel: modeContextLabel(options.tonic, options.mode, options.notation),
    contextTonic: options.tonic,
  }));
  addEdge(edges, tritone.id, tonic.id, "substitution", "subV7 resolution", 1);

  const backdoor = addChordUnique(chords, makeChord({
    notation: options.notation,
    root: mod12(options.tonic + 10),
    quality: "dominant7",
    roman: "♭VII7",
    degree: null,
    group: "substitute",
    source: "substitute",
    description: "Backdoor dominant. The flat-seven dominant resolves to I through shared tones and smooth chromatic voice leading.",
    functionLabel: "Backdoor dominant",
    tension: 4,
    contextLabel: modeContextLabel(options.tonic, options.mode, options.notation),
    contextTonic: options.tonic,
  }));
  addEdge(edges, backdoor.id, tonic.id, "substitution", "backdoor cadence", 0.94);

  const relatedTwo = addChordUnique(chords, makeChord({
    notation: options.notation,
    root: mod12(options.tonic + 8),
    quality: "minor7",
    roman: "ii7/subV",
    degree: null,
    group: "substitute",
    source: "substitute",
    description: "Related ii chord that prepares the tritone-substitute dominant.",
    functionLabel: "Related ii of subV",
    tension: 3,
    contextLabel: modeContextLabel(options.tonic, options.mode, options.notation),
    contextTonic: options.tonic,
  }));
  addEdge(edges, relatedTwo.id, tritone.id, "substitution", "related ii–subV", 0.88);
}

function addChromaticMediants(
  options: GraphOptions,
  chords: ChordDefinition[],
  edges: HarmonyEdge[],
  diatonic: ChordDefinition[],
) {
  const tonic = diatonic[0];
  const offsets = [3, 4, 8, 9];
  offsets.forEach((offset) => {
    (["major", "minor"] as const).forEach((quality) => {
      const chord = addChordUnique(chords, makeChord({
        notation: options.notation,
        root: mod12(options.tonic + offset),
        quality,
        roman: `${offset === 3 ? "♭III" : offset === 4 ? "III" : offset === 8 ? "♭VI" : "VI"}${quality === "minor" ? "m" : ""}`,
        degree: null,
        group: "chromatic",
        source: "chromatic",
        description: "Chromatic mediant relation: roots are a third apart, chord quality is retained or transformed, and one or more common tones support cinematic movement.",
        functionLabel: "Chromatic mediant region",
        tension: 3,
        contextLabel: modeContextLabel(options.tonic, options.mode, options.notation),
        contextTonic: options.tonic,
      }));
      addEdge(edges, tonic.id, chord.id, "chromaticMediant", "chromatic mediant", 0.65);
      addEdge(edges, chord.id, tonic.id, "chromaticMediant", "common-tone return", 0.62);
    });
  });
}

function addClassicalHarmony(
  options: GraphOptions,
  chords: ChordDefinition[],
  edges: HarmonyEdge[],
  diatonic: ChordDefinition[],
) {
  const tonic = diatonic[0];
  const dominant = diatonic[4];
  const neapolitan = addChordUnique(chords, makeChord({
    notation: options.notation,
    root: mod12(options.tonic + 1),
    quality: "major",
    roman: "N6 / ♭II6",
    degree: null,
    group: "classical",
    source: "classical",
    description: "Neapolitan sixth: a major chord on the lowered supertonic, normally in first inversion, intensifying predominant motion.",
    functionLabel: "Neapolitan predominant",
    tension: 4,
    symbolOverride: `N6 (${noteName(options.tonic + 1, options.notation)})`,
    contextLabel: modeContextLabel(options.tonic, options.mode, options.notation),
    contextTonic: options.tonic,
  }));
  addEdge(edges, tonic.id, neapolitan.id, "classical", "chromatic predominant", 0.64);
  addEdge(edges, neapolitan.id, dominant.id, "classical", "N6 to dominant", 0.95);

  const augSixths: Array<{ quality: ChordQuality; roman: string; label: string }> = [
    { quality: "italianAug6", roman: "It+6", label: "Italian augmented sixth" },
    { quality: "frenchAug6", roman: "Fr+6", label: "French augmented sixth" },
    { quality: "germanAug6", roman: "Ger+6", label: "German augmented sixth" },
  ];
  augSixths.forEach((item) => {
    const chord = addChordUnique(chords, makeChord({
      notation: options.notation,
      root: mod12(options.tonic + 8),
      quality: item.quality,
      roman: item.roman,
      degree: null,
      group: "classical",
      source: "classical",
      description: `${item.label}. Its outer voices form an augmented sixth that expands outward to the dominant octave.`,
      functionLabel: item.label,
      tension: 5,
      symbolOverride: item.roman,
      contextLabel: modeContextLabel(options.tonic, options.mode, options.notation),
      contextTonic: options.tonic,
    }));
    addEdge(edges, chord.id, dominant.id, "classical", "augmented-sixth resolution", 1);
  });
}

function addGlobalAtlas(
  options: GraphOptions,
  chords: ChordDefinition[],
  edges: HarmonyEdge[],
) {
  const ensure = (root: number, quality: ChordQuality) => {
    const existing = chords.find((item) => item.root === mod12(root) && item.quality === quality);
    if (existing) return existing;
    return addChordUnique(chords, makeChord({
      notation: options.notation,
      root,
      quality,
      roman: quality === "dominant7" ? "V7→" : "Global",
      degree: null,
      group: quality === "dominant7" ? "dominant" : "chromatic",
      source: "chromatic",
      description: quality === "dominant7"
        ? "Global dominant-seventh node in the circle-of-fifths resolution network."
        : "Global major/minor tonal region for modulation and common-tone exploration.",
      functionLabel: quality === "dominant7" ? "Global dominant" : "Global tonal region",
      tension: quality === "dominant7" ? 5 : 2,
      contextLabel: "Global twelve-tone atlas",
      contextTonic: root,
    }));
  };

  for (let root = 0; root < 12; root += 1) {
    ensure(root, "major");
    ensure(root, "minor");
    ensure(root, "dominant7");
  }

  for (let root = 0; root < 12; root += 1) {
    const major = ensure(root, "major");
    const minor = ensure(root, "minor");
    const dominant = ensure(root, "dominant7");
    const relativeMinor = ensure(root + 9, "minor");
    const relativeMajor = ensure(root + 3, "major");
    const fifthMajor = ensure(root + 7, "major");
    const resolutionMajor = ensure(root + 5, "major");
    const resolutionMinor = ensure(root + 5, "minor");

    addEdge(edges, major.id, minor.id, "borrowed", "parallel mode", 0.48);
    addEdge(edges, minor.id, major.id, "borrowed", "parallel mode", 0.48);
    addEdge(edges, major.id, relativeMinor.id, "relative", "relative minor", 0.7);
    addEdge(edges, minor.id, relativeMajor.id, "relative", "relative major", 0.7);
    addEdge(edges, major.id, fifthMajor.id, "modulation", "fifth-axis modulation", 0.48);
    addEdge(edges, dominant.id, resolutionMajor.id, "dominant", "resolves to major", 1);
    addEdge(edges, dominant.id, resolutionMinor.id, "dominant", "resolves to minor", 0.93);
  }
}

function buildFunctionalGraph(options: GraphOptions): HarmonyGraph {
  const diatonic = buildDiatonic(options);
  const chords: ChordDefinition[] = [...diatonic];
  const edges: HarmonyEdge[] = [];

  PATHWAYS.forEach(([from, to, relation, label, strength]) => {
    addEdge(edges, diatonic[from].id, diatonic[to].id, relation, label, strength);
  });

  if (options.showSecondaryDominants && options.density >= 2) addSecondaryDominants(options, chords, edges, diatonic);
  if (options.showBorrowed && options.density >= 2) addBorrowedHarmony(options, chords, edges, diatonic);
  if (options.showDiminished && options.density >= 2) addDiminishedNetwork(options, chords, edges, diatonic);
  if (options.showSubstitutions && options.density >= 2) addSubstitutions(options, chords, edges, diatonic);
  if (options.showChromaticMediants && options.density >= 2) addChromaticMediants(options, chords, edges, diatonic);
  if (options.showClassicalHarmony && options.density >= 2) addClassicalHarmony(options, chords, edges, diatonic);
  if (options.density === 3) addGlobalAtlas(options, chords, edges);

  if (options.showCommonTone) {
    const edgeLimit = options.density === 3 ? 420 : 190;
    for (let i = 0; i < chords.length; i += 1) {
      for (let j = i + 1; j < chords.length; j += 1) {
        if (edges.length >= edgeLimit) break;
        const shared = commonPitchClassCount(chords[i].pitchClasses, chords[j].pitchClasses);
        const threshold = Math.min(3, Math.max(2, Math.min(chords[i].pitchClasses.length, chords[j].pitchClasses.length) - 1));
        if (shared >= threshold && !edges.some((edge) => edge.source === chords[i].id && edge.target === chords[j].id)) {
          addEdge(edges, chords[i].id, chords[j].id, "commonTone", `${shared} shared tones`, 0.3);
        }
      }
    }
  }

  return {
    chords,
    edges,
    statistics: { chordCount: chords.length, edgeCount: edges.length, contextCount: 1 },
  };
}

interface UniverseContext {
  path: string;
  tonic: number;
  mode: ModeName;
  depth: number;
  x: number;
  y: number;
  angle: number;
  label: string;
  incomingRole?: string;
}

interface UniverseRole {
  key: string;
  offset: number;
  quality: ChordQuality;
  roman: string;
  group: ChordGroup;
  relation: RelationType;
  label: string;
  tension: number;
  angle: number;
}

function universeRoles(mode: ModeName, options: GraphOptions): UniverseRole[] {
  const minor = MODE_DEFINITIONS[mode].family === "minor";
  const roles: UniverseRole[] = [
    { key: "dominant", offset: 7, quality: "dominant7", roman: "V7", group: "dominant", relation: "dominant", label: "dominant resolution", tension: 5, angle: -Math.PI / 2 },
    { key: "subdominant", offset: 5, quality: minor ? "minor" : "major", roman: minor ? "iv" : "IV", group: "predominant", relation: "diatonic", label: "subdominant region", tension: 3, angle: -Math.PI / 6 },
    { key: "relative", offset: minor ? 3 : 9, quality: minor ? "major" : "minor", roman: minor ? "♭III" : "vi", group: "tonic", relation: "relative", label: "relative key", tension: 2, angle: Math.PI / 6 },
    { key: "supertonic", offset: 2, quality: minor ? "diminished" : "minor", roman: minor ? "ii°" : "ii", group: "predominant", relation: "diatonic", label: "predominant approach", tension: 3, angle: Math.PI / 2 },
    { key: "mediant", offset: minor ? 3 : 4, quality: minor ? "major" : "minor", roman: minor ? "♭III" : "iii", group: "tonic", relation: "diatonic", label: "mediant color", tension: 2, angle: (5 * Math.PI) / 6 },
    { key: "leading", offset: 11, quality: "diminished", roman: "vii°", group: "dominant", relation: "diminished", label: "leading-tone pull", tension: 5, angle: (7 * Math.PI) / 6 },
  ];
  if (options.showBorrowed) {
    roles.push({ key: "borrowedSix", offset: 8, quality: "major", roman: "♭VI", group: "borrowed", relation: "borrowed", label: "borrowed submediant", tension: 3, angle: (3 * Math.PI) / 2 });
  }
  if (options.showSubstitutions) {
    roles.push({ key: "tritone", offset: 1, quality: "dominant7", roman: "subV7", group: "substitute", relation: "substitution", label: "tritone substitute", tension: 5, angle: (11 * Math.PI) / 6 });
  }
  if (options.showChromaticMediants) {
    roles.push({ key: "chromaticMediant", offset: 4, quality: "major", roman: "III", group: "chromatic", relation: "chromaticMediant", label: "chromatic mediant", tension: 3, angle: Math.PI });
  }
  return roles;
}

function childTransitions(context: UniverseContext, options: GraphOptions): Array<{ role: string; tonic: number; mode: ModeName; label: string }> {
  const minor = MODE_DEFINITIONS[context.mode].family === "minor";
  const all = [
    { role: "dominant", tonic: mod12(context.tonic + 7), mode: "major" as ModeName, label: "dominant region" },
    { role: "relative", tonic: mod12(context.tonic + (minor ? 3 : 9)), mode: minor ? "major" as ModeName : "naturalMinor" as ModeName, label: "relative region" },
    { role: "subdominant", tonic: mod12(context.tonic + 5), mode: minor ? "naturalMinor" as ModeName : "major" as ModeName, label: "subdominant region" },
    { role: "parallel", tonic: context.tonic, mode: minor ? "major" as ModeName : "naturalMinor" as ModeName, label: "parallel mode" },
    { role: "chromaticMediant", tonic: mod12(context.tonic + (minor ? 8 : 4)), mode: minor ? "major" as ModeName : "major" as ModeName, label: "chromatic mediant" },
  ];
  const count = context.depth === 0 ? (options.density === 1 ? 3 : options.density === 2 ? 4 : 5) : options.density === 3 ? 4 : 3;
  return all.slice(0, count);
}

function createUniverseCluster(
  context: UniverseContext,
  options: GraphOptions,
  chords: ChordDefinition[],
  edges: HarmonyEdge[],
): { center: ChordDefinition; roleNodes: Map<string, ChordDefinition> } {
  const contextLabel = modeContextLabel(context.tonic, context.mode, options.notation);
  const tonicQuality = baseTriadQualityForMode(context.mode);
  const center = makeChord({
    id: `u-${context.path}-center-${context.tonic}-${tonicQuality}`,
    notation: options.notation,
    root: context.tonic,
    quality: tonicQuality,
    roman: "I",
    degree: 0,
    group: "tonic",
    source: "universe",
    description: `Local tonic of the ${contextLabel} harmonic context. This contextual copy can connect to a different branch even when the same chord symbol appears elsewhere.`,
    functionLabel: context.depth === 0 ? "Root tonal center" : context.label,
    tension: 1,
    contextLabel,
    contextTonic: context.tonic,
    depth: context.depth,
    position: { x: context.x, y: context.y },
  });
  addChordUnique(chords, center, true);

  const roleNodes = new Map<string, ChordDefinition>();
  const roles = universeRoles(context.mode, options).slice(0, options.density === 1 ? 6 : options.density === 2 ? 8 : 9);
  const radius = context.depth === 0 ? 220 : context.depth === 1 ? 170 : 145;
  roles.forEach((role, index) => {
    const angle = role.angle + context.angle * 0.12;
    const x = context.x + Math.cos(angle) * radius;
    const y = context.y + Math.sin(angle) * radius;
    const chord = makeChord({
      id: `u-${context.path}-${role.key}-${mod12(context.tonic + role.offset)}-${role.quality}-${index}`,
      notation: options.notation,
      root: mod12(context.tonic + role.offset),
      quality: role.quality,
      roman: role.roman,
      degree: null,
      group: role.group,
      source: "universe",
      description: `${role.label} inside ${contextLabel}. The node is intentionally contextual, so the same symbol may reappear in another branch with a different harmonic role.`,
      functionLabel: role.label,
      tension: role.tension,
      contextLabel,
      contextTonic: context.tonic,
      depth: context.depth,
      position: { x, y },
    });
    addChordUnique(chords, chord, true);
    roleNodes.set(role.key, chord);
    if (role.key === "dominant" || role.key === "leading" || role.key === "tritone") {
      addEdge(edges, chord.id, center.id, role.relation, role.label, role.key === "dominant" ? 1 : 0.9);
    } else {
      addEdge(edges, center.id, chord.id, role.relation, role.label, 0.65);
      if (["subdominant", "relative", "borrowedSix"].includes(role.key)) addEdge(edges, chord.id, center.id, role.relation, "return to local tonic", 0.68);
    }
  });

  const dominant = roleNodes.get("dominant");
  const subdominant = roleNodes.get("subdominant");
  const supertonic = roleNodes.get("supertonic");
  if (supertonic && dominant) addEdge(edges, supertonic.id, dominant.id, "diatonic", "ii–V motion", 0.92);
  if (subdominant && dominant) addEdge(edges, subdominant.id, dominant.id, "diatonic", "IV–V motion", 0.86);
  return { center, roleNodes };
}

function buildUniverseGraph(options: GraphOptions): HarmonyGraph {
  const chords: ChordDefinition[] = [];
  const edges: HarmonyEdge[] = [];
  const contexts: UniverseContext[] = [{
    path: "root",
    tonic: options.tonic,
    mode: options.mode,
    depth: 0,
    x: 0,
    y: 0,
    angle: -Math.PI / 2,
    label: "Root context",
  }];
  const clusterByPath = new Map<string, ReturnType<typeof createUniverseCluster>>();
  let cursor = 0;
  const maxContexts = options.universeDepth === 1 ? 1 : options.universeDepth === 2 ? 6 : 24;

  while (cursor < contexts.length && contexts.length <= maxContexts) {
    const context = contexts[cursor];
    const cluster = createUniverseCluster(context, options, chords, edges);
    clusterByPath.set(context.path, cluster);

    if (context.depth + 1 < options.universeDepth) {
      const transitions = childTransitions(context, options);
      const levelRadius = context.depth === 0 ? 880 : 680;
      transitions.forEach((transition, index) => {
        if (contexts.length >= maxContexts) return;
        const spread = context.depth === 0 ? Math.PI * 2 : 1.35;
        const angle = context.depth === 0
          ? -Math.PI / 2 + (index / transitions.length) * Math.PI * 2
          : context.angle - spread / 2 + (index / Math.max(1, transitions.length - 1)) * spread;
        const child: UniverseContext = {
          path: `${context.path}.${transition.role}.${index}`,
          tonic: transition.tonic,
          mode: transition.mode,
          depth: context.depth + 1,
          x: context.x + Math.cos(angle) * levelRadius,
          y: context.y + Math.sin(angle) * levelRadius,
          angle,
          label: transition.label,
          incomingRole: transition.role,
        };
        contexts.push(child);
      });
    }
    cursor += 1;
  }

  contexts.slice(1).forEach((context) => {
    const parentPath = context.path.split(".").slice(0, -2).join(".");
    const parent = clusterByPath.get(parentPath);
    const child = clusterByPath.get(context.path);
    if (!parent || !child) return;
    const source = parent.roleNodes.get(context.incomingRole ?? "") ?? parent.center;
    addEdge(edges, source.id, child.center.id, "modulation", context.label, 0.82);
  });

  if (options.showCommonTone) {
    for (let i = 0; i < chords.length; i += 1) {
      for (let j = i + 1; j < chords.length; j += 1) {
        if (edges.length > 520) break;
        if (Math.abs((chords[i].depth ?? 0) - (chords[j].depth ?? 0)) > 1) continue;
        const shared = commonPitchClassCount(chords[i].pitchClasses, chords[j].pitchClasses);
        if (shared >= 2 && chords[i].contextLabel !== chords[j].contextLabel) {
          addEdge(edges, chords[i].id, chords[j].id, "commonTone", `${shared} shared tones`, 0.24);
        }
      }
    }
  }

  return {
    chords,
    edges,
    statistics: { chordCount: chords.length, edgeCount: edges.length, contextCount: contexts.length },
  };
}

export function buildHarmonyGraph(options: GraphOptions): HarmonyGraph {
  return options.view === "universe" ? buildUniverseGraph(options) : buildFunctionalGraph(options);
}

function positionForChord(chord: ChordDefinition, index: number, total: number, tonicId: string) {
  if (chord.position) return chord.position;
  if (chord.id === tonicId) return { x: 0, y: 0 };

  let radius = 290;
  let phase = -Math.PI / 2;
  if (chord.source === "secondary") {
    radius = 500;
    phase = -Math.PI / 2 + 0.12;
  } else if (chord.source === "borrowed") {
    radius = 420;
    phase = Math.PI / 8;
  } else if (chord.source === "substitute") {
    radius = 590;
    phase = Math.PI / 3;
  } else if (chord.source === "classical") {
    radius = 650;
    phase = Math.PI / 2;
  } else if (chord.source === "chromatic") {
    radius = chord.quality === "major" ? 720 : chord.quality === "minor" ? 830 : 940;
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
  const tonic = graph.chords.find((chord) => chord.degree === 0 && chord.source === "diatonic")
    ?? graph.chords.find((chord) => chord.degree === 0)
    ?? graph.chords[0];
  const bySource = new Map<string, ChordDefinition[]>();
  const groupKey = (chord: ChordDefinition) => {
    if (chord.position) return `positioned-${chord.contextLabel}`;
    return chord.source === "chromatic" ? `${chord.source}-${chord.quality}` : chord.source;
  };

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
      position: positionForChord(chord, index, siblings.length, tonic?.id ?? ""),
      data: { chord },
      draggable: true,
      selectable: true,
    } satisfies Node<ChordNodeData>;
  });

  const edgeStyles: Record<RelationType, { stroke: string; strokeWidth: number; strokeDasharray?: string }> = {
    diatonic: { stroke: "var(--edge-diatonic)", strokeWidth: 1.4 },
    dominant: { stroke: "var(--edge-dominant)", strokeWidth: 2.3 },
    relative: { stroke: "var(--edge-relative)", strokeWidth: 1.8 },
    borrowed: { stroke: "var(--edge-borrowed)", strokeWidth: 1.5, strokeDasharray: "7 5" },
    commonTone: { stroke: "var(--edge-common)", strokeWidth: 1.05, strokeDasharray: "3 7" },
    diminished: { stroke: "var(--edge-dominant)", strokeWidth: 1.8, strokeDasharray: "2 4" },
    substitution: { stroke: "var(--edge-substitute, #d8a4ff)", strokeWidth: 1.8, strokeDasharray: "8 4" },
    chromaticMediant: { stroke: "var(--edge-chromatic, #ff8ca6)", strokeWidth: 1.6 },
    classical: { stroke: "var(--edge-classical, #9ad5ff)", strokeWidth: 1.8, strokeDasharray: "10 4" },
    modulation: { stroke: "var(--edge-modulation, #ffffff)", strokeWidth: 2.05 },
  };

  const edges = graph.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    type: edge.relation === "modulation" ? "bezier" : "smoothstep",
    animated: edge.relation === "dominant" || edge.relation === "modulation",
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
