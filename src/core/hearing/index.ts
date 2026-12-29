// Decides from the strengths of a sound which of the asked keys were played.

/** From which share of the strongest note a note counts as sounding. Chosen with a real piano and mixed recordings. */
export const THRESHOLD = 0.15;

export type Strengths = ReadonlyMap<number, number>;

export const sounds = (strengths: Strengths, key: number): boolean => (strengths.get(key) ?? 0) > THRESHOLD;

/**
 * The asked keys that sound. None if a key with another name was the strongest. The strongest name counts for the asked
 * key with this name, whatever its octave: over a held lower C, a new C is often heard only as the one above.
 */
export function confirmed(strengths: Strengths, asked: readonly number[]): number[] {
  let strongest: number | undefined;
  for (const [key, strength] of strengths) {
    if (strongest === undefined || strength > strengths.get(strongest)!) strongest = key;
  }
  if (strongest === undefined) return [];
  const namesakes = asked.filter((key) => (key - strongest) % 12 === 0);
  if (namesakes.length === 0) return [];
  return asked.filter((key) => sounds(strengths, key) || (namesakes.length === 1 && key === namesakes[0]));
}

/** The keys the microphone can tell apart, from A2 to C6. */
export const isAudible = (key: number): boolean => key >= 45 && key <= 84;
