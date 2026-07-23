import { nearestVoicing } from "./theory";
import type { ProgressionChord } from "./types";

export interface VoiceLeadingStep {
  from: string;
  to: string;
  movement: number;
  retainedTones: number;
  rating: "Excellent" | "Smooth" | "Moderate" | "Wide";
}

function minimumMovement(from: number[], to: number[]): number {
  const target = nearestVoicing(from, to.map((note) => note % 12));
  return target.reduce((total, note, index) => total + Math.abs(note - (from[index] ?? from[from.length - 1] ?? 60)), 0);
}

export function analyzeVoiceLeading(progression: ProgressionChord[]): VoiceLeadingStep[] {
  const steps: VoiceLeadingStep[] = [];
  for (let index = 0; index < progression.length - 1; index += 1) {
    const current = progression[index];
    const next = progression[index + 1];
    const movement = minimumMovement(current.notes, next.notes);
    const currentPcs = new Set(current.notes.map((note) => note % 12));
    const retainedTones = next.notes.filter((note) => currentPcs.has(note % 12)).length;
    const rating = movement <= 4 ? "Excellent" : movement <= 8 ? "Smooth" : movement <= 14 ? "Moderate" : "Wide";
    steps.push({ from: current.symbol, to: next.symbol, movement, retainedTones, rating });
  }
  return steps;
}

export function voiceLeadingScore(progression: ProgressionChord[]): number {
  const steps = analyzeVoiceLeading(progression);
  if (steps.length === 0) return 100;
  const average = steps.reduce((sum, step) => sum + step.movement, 0) / steps.length;
  return Math.max(0, Math.min(100, Math.round(100 - average * 4)));
}
