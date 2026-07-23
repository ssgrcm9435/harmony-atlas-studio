let toneModule: any = null;
let synth: any = null;
let initialized = false;

async function ensureAudio() {
  if (typeof window === "undefined") return null;
  if (!toneModule) toneModule = await import("tone");
  if (!initialized) {
    await toneModule.start();
    synth = new toneModule.PolySynth(toneModule.Synth, {
      oscillator: { type: "triangle8" },
      envelope: { attack: 0.015, decay: 0.25, sustain: 0.48, release: 1.2 },
    }).toDestination();
    synth.volume.value = -10;
    initialized = true;
  }
  return { Tone: toneModule, synth };
}

function midiFrequency(midi: number) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export async function playChord(notes: number[], duration: string | number = "2n", velocity = 0.72) {
  const audio = await ensureAudio();
  if (!audio?.synth) return;
  const frequencies = notes.map(midiFrequency);
  audio.synth.triggerAttackRelease(frequencies, duration, undefined, velocity);
}

export async function playNote(note: number, duration = "8n") {
  return playChord([note], duration, 0.65);
}

export function stopAudio() {
  synth?.releaseAll();
}
