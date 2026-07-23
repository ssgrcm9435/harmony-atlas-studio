import type { ProgressionChord } from "./types";

function variableLength(value: number): number[] {
  let buffer = value & 0x7f;
  const bytes: number[] = [];
  while ((value >>= 7)) {
    buffer <<= 8;
    buffer |= (value & 0x7f) | 0x80;
  }
  while (true) {
    bytes.push(buffer & 0xff);
    if (buffer & 0x80) buffer >>= 8;
    else break;
  }
  return bytes;
}

function uint32(value: number): number[] {
  return [(value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff];
}

function uint16(value: number): number[] {
  return [(value >>> 8) & 0xff, value & 0xff];
}

export function progressionToMidi(progression: ProgressionChord[], bpm: number): Blob {
  const ticksPerQuarter = 480;
  const track: number[] = [];
  const microsPerQuarter = Math.round(60_000_000 / Math.max(30, Math.min(240, bpm)));

  track.push(0x00, 0xff, 0x51, 0x03, (microsPerQuarter >> 16) & 0xff, (microsPerQuarter >> 8) & 0xff, microsPerQuarter & 0xff);
  track.push(0x00, 0xff, 0x58, 0x04, 0x04, 0x02, 0x18, 0x08);

  progression.forEach((chord) => {
    const notes = chord.notes.map((note) => Math.max(0, Math.min(127, note)));
    notes.forEach((note, index) => track.push(...variableLength(index === 0 ? 0 : 0), 0x90, note, 0x58));
    const duration = Math.max(1, chord.beats) * ticksPerQuarter;
    notes.forEach((note, index) => track.push(...variableLength(index === 0 ? duration : 0), 0x80, note, 0x30));
  });

  track.push(0x00, 0xff, 0x2f, 0x00);

  const header = [0x4d, 0x54, 0x68, 0x64, ...uint32(6), ...uint16(0), ...uint16(1), ...uint16(ticksPerQuarter)];
  const trackChunk = [0x4d, 0x54, 0x72, 0x6b, ...uint32(track.length), ...track];
  return new Blob([new Uint8Array([...header, ...trackChunk])], { type: "audio/midi" });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 500);
}
