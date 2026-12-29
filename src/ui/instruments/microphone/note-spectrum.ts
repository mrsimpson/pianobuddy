// Which piano notes started between two short pieces of sound? Compares their spectra and explains the increase as a
// sum of notes, each with its overtones. Pure computation: no browser, no microphone.

export const LOWEST = 45;
export const HIGHEST = 84;
const OVERTONES = 8;
const ROUNDS = 100;
/**
 * A key that sounds has a fundamental at most this far below the strongest partial (24 dB). Without it, a note is only
 * guessed from overtones of other keys. Phones and soft playing weaken low fundamentals, so the second and third partial
 * together also count. Chosen with a recording of a real piano on a phone.
 */
const LEAST_FUNDAMENTAL = 10 ** (-24 / 20);
/** Rumble below the lowest note does not count as the strongest partial. */
const LOWEST_HERTZ = 80;

/** Magnitudes of the Hann-weighted spectrum. The length of `sound` is a power of two. */
export function magnitudes(sound: Float32Array): Float64Array {
  const n = sound.length;
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  for (let i = 0, j = 0; i < n; i++) {
    re[j] = (sound[i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
  }
  for (let size = 2; size <= n; size *= 2) {
    const half = size / 2;
    for (let k = 0; k < half; k++) {
      const c = Math.cos((-2 * Math.PI * k) / size);
      const s = Math.sin((-2 * Math.PI * k) / size);
      for (let p = k; p < n; p += size) {
        const q = p + half;
        const x = re[q]! * c - im[q]! * s;
        const y = re[q]! * s + im[q]! * c;
        re[q] = re[p]! - x;
        im[q] = im[p]! - y;
        re[p]! += x;
        im[p]! += y;
      }
    }
  }
  return Float64Array.from({ length: n / 2 }, (_, i) => Math.hypot(re[i]!, im[i]!));
}

export type NoteStrengths = ReadonlyMap<number, number>;

/** Prepares the overtone patterns once; the returned function gives each note's strength, the strongest being 1. */
export function noteFinder(sampleRate: number, length: number) {
  const notes = Array.from({ length: HIGHEST - LOWEST + 1 }, (_, i) => LOWEST + i);
  const patterns = notes.map((note) => pattern(note, sampleRate, length));
  const overlap = patterns.map((a) => patterns.map((b) => dot(a, b)));

  return (before: Float32Array, after: Float32Array): NoteStrengths => {
    const old = magnitudes(before);
    const growth = magnitudes(after).map((value, i) => Math.max(0, value - old[i]!));
    const increase = growth.map(Math.sqrt);
    const target = patterns.map((p) => dot(p, increase));
    const strength = notes.map(() => 0);
    for (let round = 0; round < ROUNDS; round++) {
      for (let i = 0; i < notes.length; i++) {
        let rest = target[i]!;
        for (let j = 0; j < notes.length; j++) if (j !== i) rest -= overlap[i]![j]! * strength[j]!;
        strength[i] = Math.max(0, rest);
      }
    }
    const loudest = Math.max(...growth.subarray(Math.ceil((LOWEST_HERTZ * length) / sampleRate)));
    notes.forEach((note, i) => {
      const partial = (k: number) => {
        const bin = Math.round((k * frequencyOf(note) * length) / sampleRate);
        return Math.max(...growth.subarray(bin - 1, bin + 2));
      };
      const byOvertones = Math.min(partial(2), partial(3)) > LEAST_FUNDAMENTAL * loudest;
      if (partial(1) < LEAST_FUNDAMENTAL * loudest && !byOvertones) strength[i] = 0;
    });
    const strongest = Math.max(...strength) || 1;
    return new Map(notes.map((note, i) => [note, strength[i]! / strongest]));
  };
}

const frequencyOf = (note: number) => 440 * 2 ** ((note - 69) / 12);

function pattern(note: number, sampleRate: number, length: number): Float64Array {
  const bins = new Float64Array(length / 2);
  const base = (frequencyOf(note) * length) / sampleRate;
  for (let k = 1; k <= OVERTONES; k++) {
    const centre = base * k;
    for (let bin = Math.ceil(centre - 2); bin < centre + 2 && bin < bins.length; bin++) {
      bins[bin] = Math.max(bins[bin]!, Math.cos(((bin - centre) * Math.PI) / 4) / Math.sqrt(k));
    }
  }
  const norm = Math.hypot(...bins);
  return bins.map((value) => value / norm);
}

function dot(a: Float64Array, b: Float64Array): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i]! * b[i]!;
  return sum;
}
