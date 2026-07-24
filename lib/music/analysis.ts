import type { ProgressionChord } from "./types";
import { mod12 } from "./theory";

export interface ProgressionAnalysis {
  cadence: string;
  totalBeats: number;
  uniquePitchClasses: number;
  commonToneContinuity: number;
}

export function analyzeProgression(progression: ProgressionChord[], tonic: number): ProgressionAnalysis {
  const totalBeats = progression.reduce((sum, chord) => sum + chord.beats, 0);
  const pitches = new Set(progression.flatMap((chord) => chord.notes.map(mod12)));
  let shared = 0;
  let comparisons = 0;
  for (let index = 1; index < progression.length; index += 1) {
    const previous = new Set(progression[index - 1].notes.map(mod12));
    shared += progression[index].notes.map(mod12).filter((pc) => previous.has(pc)).length;
    comparisons += Math.max(1, Math.min(previous.size, progression[index].notes.length));
  }

  let cadence = "Open ending";
  if (progression.length >= 2) {
    const previousRoot = mod12(progression.at(-2)?.notes[0] ?? 0);
    const lastRoot = mod12(progression.at(-1)?.notes[0] ?? 0);
    if (lastRoot === mod12(tonic)) {
      if (previousRoot === mod12(tonic + 7)) cadence = "Authentic / dominant–tonic cadence";
      else if (previousRoot === mod12(tonic + 5)) cadence = "Plagal cadence";
      else if (previousRoot === mod12(tonic + 10)) cadence = "Backdoor / modal cadence";
      else if (previousRoot === mod12(tonic + 1)) cadence = "Tritone-substitute cadence";
      else cadence = "Tonic arrival";
    } else if (previousRoot === mod12(tonic + 7) && lastRoot === mod12(tonic + 9)) {
      cadence = "Deceptive cadence";
    } else if (lastRoot === mod12(tonic + 7)) {
      cadence = "Half cadence";
    }
  }

  return {
    cadence,
    totalBeats,
    uniquePitchClasses: pitches.size,
    commonToneContinuity: comparisons === 0 ? 0 : Math.round((shared / comparisons) * 100),
  };
}
