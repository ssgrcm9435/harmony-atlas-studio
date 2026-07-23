"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ModeName, Notation, ProgressionChord } from "./music/types";

interface HarmonyState {
  tonic: number;
  mode: ModeName;
  notation: Notation;
  density: 1 | 2 | 3;
  showSevenths: boolean;
  showSecondaryDominants: boolean;
  showBorrowed: boolean;
  showCommonTone: boolean;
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
  toggleSevenths: () => void;
  toggleSecondaryDominants: () => void;
  toggleBorrowed: () => void;
  toggleCommonTone: () => void;
  toggleTheme: () => void;
  toggleAudio: () => void;
  setBpm: (bpm: number) => void;
  toggleLoop: () => void;
  setSelectedChord: (id: string | null) => void;
  addChord: (chord: Omit<ProgressionChord, "uid">) => void;
  removeChord: (uid: string) => void;
  moveChord: (from: number, to: number) => void;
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
      showSevenths: false,
      showSecondaryDominants: true,
      showBorrowed: true,
      showCommonTone: false,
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
      setNotation: (notation) => set({ notation }),
      setDensity: (density) => set({ density }),
      toggleSevenths: () => set((state) => ({ showSevenths: !state.showSevenths })),
      toggleSecondaryDominants: () => set((state) => ({ showSecondaryDominants: !state.showSecondaryDominants })),
      toggleBorrowed: () => set((state) => ({ showBorrowed: !state.showBorrowed })),
      toggleCommonTone: () => set((state) => ({ showCommonTone: !state.showCommonTone })),
      toggleTheme: () => set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
      toggleAudio: () => set((state) => ({ audioEnabled: !state.audioEnabled })),
      setBpm: (bpm) => set({ bpm: Math.max(30, Math.min(240, bpm)) }),
      toggleLoop: () => set((state) => ({ loop: !state.loop })),
      setSelectedChord: (selectedChordId) => set({ selectedChordId }),
      addChord: (chord) =>
        set((state) => ({ progression: [...state.progression, { ...chord, uid: crypto.randomUUID() }] })),
      removeChord: (uid) => set((state) => ({ progression: state.progression.filter((chord) => chord.uid !== uid) })),
      moveChord: (from, to) =>
        set((state) => {
          const progression = [...state.progression];
          if (from < 0 || to < 0 || from >= progression.length || to >= progression.length) return state;
          const [item] = progression.splice(from, 1);
          progression.splice(to, 0, item);
          return { progression };
        }),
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
      name: "harmony-atlas-studio-v1",
      partialize: (state: HarmonyState) => ({
        tonic: state.tonic,
        mode: state.mode,
        notation: state.notation,
        density: state.density,
        showSevenths: state.showSevenths,
        showSecondaryDominants: state.showSecondaryDominants,
        showBorrowed: state.showBorrowed,
        showCommonTone: state.showCommonTone,
        theme: state.theme,
        audioEnabled: state.audioEnabled,
        bpm: state.bpm,
        loop: state.loop,
        progression: state.progression,
      }),
    },
  ),
);
