"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AtlasView,
  ChordComplexity,
  ModeName,
  Notation,
  ProgressionChord,
} from "./music/types";

interface HarmonyState {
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
  theme: "dark" | "light";
  audioEnabled: boolean;
  bpm: number;
  loop: boolean;
  selectedChordId: string | null;
  progression: ProgressionChord[];
  activeStep: number;
  isPlaying: boolean;
  explorerOpen: boolean;
  inspectorOpen: boolean;
  searchOpen: boolean;
  helpOpen: boolean;

  setTonic: (tonic: number) => void;
  setMode: (mode: ModeName) => void;
  setNotation: (notation: Notation) => void;
  setDensity: (density: 1 | 2 | 3) => void;
  setView: (view: AtlasView) => void;
  setUniverseDepth: (depth: 1 | 2 | 3) => void;
  setComplexity: (complexity: ChordComplexity) => void;
  toggleSecondaryDominants: () => void;
  toggleBorrowed: () => void;
  toggleCommonTone: () => void;
  toggleDiminished: () => void;
  toggleSubstitutions: () => void;
  toggleChromaticMediants: () => void;
  toggleClassicalHarmony: () => void;
  toggleTheme: () => void;
  toggleAudio: () => void;
  setBpm: (bpm: number) => void;
  toggleLoop: () => void;
  setSelectedChord: (id: string | null) => void;
  exploreAsCenter: (root: number, mode: ModeName) => void;
  addChord: (chord: Omit<ProgressionChord, "uid">) => void;
  removeChord: (uid: string) => void;
  moveChord: (from: number, to: number) => void;
  updateChordBeats: (uid: string, beats: number) => void;
  clearProgression: () => void;
  setProgression: (progression: ProgressionChord[]) => void;
  setActiveStep: (step: number) => void;
  setIsPlaying: (playing: boolean) => void;
  setExplorerOpen: (open: boolean) => void;
  setInspectorOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setHelpOpen: (open: boolean) => void;
}

export const useHarmonyStore = create<HarmonyState>()(
  persist(
    (set) => ({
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
      theme: "dark",
      audioEnabled: true,
      bpm: 92,
      loop: false,
      selectedChordId: null,
      progression: [],
      activeStep: -1,
      isPlaying: false,
      explorerOpen: false,
      inspectorOpen: false,
      searchOpen: false,
      helpOpen: false,

      setTonic: (tonic) => set({ tonic, selectedChordId: null }),
      setMode: (mode) => set({ mode, selectedChordId: null }),
      setNotation: (notation) => set({ notation, selectedChordId: null }),
      setDensity: (density) => set({ density, selectedChordId: null }),
      setView: (view) => set({ view, selectedChordId: null }),
      setUniverseDepth: (universeDepth) => set({ universeDepth, selectedChordId: null }),
      setComplexity: (complexity) => set({ complexity, selectedChordId: null }),
      toggleSecondaryDominants: () => set((state) => ({ showSecondaryDominants: !state.showSecondaryDominants, selectedChordId: null })),
      toggleBorrowed: () => set((state) => ({ showBorrowed: !state.showBorrowed, selectedChordId: null })),
      toggleCommonTone: () => set((state) => ({ showCommonTone: !state.showCommonTone, selectedChordId: null })),
      toggleDiminished: () => set((state) => ({ showDiminished: !state.showDiminished, selectedChordId: null })),
      toggleSubstitutions: () => set((state) => ({ showSubstitutions: !state.showSubstitutions, selectedChordId: null })),
      toggleChromaticMediants: () => set((state) => ({ showChromaticMediants: !state.showChromaticMediants, selectedChordId: null })),
      toggleClassicalHarmony: () => set((state) => ({ showClassicalHarmony: !state.showClassicalHarmony, selectedChordId: null })),
      toggleTheme: () => set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
      toggleAudio: () => set((state) => ({ audioEnabled: !state.audioEnabled })),
      setBpm: (bpm) => set({ bpm: Math.max(30, Math.min(240, Number.isFinite(bpm) ? bpm : 92)) }),
      toggleLoop: () => set((state) => ({ loop: !state.loop })),
      setSelectedChord: (selectedChordId) => set({ selectedChordId }),
      exploreAsCenter: (tonic, mode) => set({ tonic, mode, view: "universe", selectedChordId: null }),
      addChord: (chord) => set((state) => ({ progression: [...state.progression, { ...chord, uid: crypto.randomUUID() }] })),
      removeChord: (uid) => set((state) => ({ progression: state.progression.filter((chord) => chord.uid !== uid) })),
      moveChord: (from, to) => set((state) => {
        const progression = [...state.progression];
        if (from < 0 || to < 0 || from >= progression.length || to >= progression.length) return state;
        const [item] = progression.splice(from, 1);
        progression.splice(to, 0, item);
        return { progression };
      }),
      updateChordBeats: (uid, beats) => set((state) => ({
        progression: state.progression.map((chord) => chord.uid === uid
          ? { ...chord, beats: Math.max(0.25, Math.min(16, Number.isFinite(beats) ? beats : 4)) }
          : chord),
      })),
      clearProgression: () => set({ progression: [], activeStep: -1, isPlaying: false }),
      setProgression: (progression) => set({ progression }),
      setActiveStep: (activeStep) => set({ activeStep }),
      setIsPlaying: (isPlaying) => set({ isPlaying }),
      setExplorerOpen: (explorerOpen) => set({ explorerOpen }),
      setInspectorOpen: (inspectorOpen) => set({ inspectorOpen }),
      setSearchOpen: (searchOpen) => set({ searchOpen }),
      setHelpOpen: (helpOpen) => set({ helpOpen }),
    }),
    {
      name: "harmony-atlas-studio-v2",
      version: 2,
      partialize: (state: HarmonyState) => ({
        tonic: state.tonic,
        mode: state.mode,
        notation: state.notation,
        density: state.density,
        view: state.view,
        universeDepth: state.universeDepth,
        complexity: state.complexity,
        showSecondaryDominants: state.showSecondaryDominants,
        showBorrowed: state.showBorrowed,
        showCommonTone: state.showCommonTone,
        showDiminished: state.showDiminished,
        showSubstitutions: state.showSubstitutions,
        showChromaticMediants: state.showChromaticMediants,
        showClassicalHarmony: state.showClassicalHarmony,
        theme: state.theme,
        audioEnabled: state.audioEnabled,
        bpm: state.bpm,
        loop: state.loop,
        progression: state.progression,
      }),
    },
  ),
);
