import { normalizeChar } from "./normalize";

export { normalizeChar };

export type CharStatus = "pending" | "correct" | "incorrect";

export interface Keystroke {
  char: string;
  timestamp: number;
  correct: boolean;
}

export interface RaceStats {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  elapsedMs: number;
}

/** Per-character status obtained by comparing the typed prefix to the target text. */
export function getCharStatuses(target: string, typed: string): CharStatus[] {
  return target.split("").map((targetChar, i) => {
    if (i >= typed.length) return "pending";
    return normalizeChar(typed[i]) === normalizeChar(targetChar)
      ? "correct"
      : "incorrect";
  });
}

/**
 * TypeRacer/KeyHero-style completion: reaching the target length isn't
 * enough, every character has to be correct. Typing itself is never
 * blocked mid-race — this only gates when the race is allowed to end, so
 * a mistake has to be backspaced and fixed before the run can finish.
 */
export function isComplete(target: string, typed: string): boolean {
  if (target.length === 0 || typed.length !== target.length) return false;
  return getCharStatuses(target, typed).every((status) => status === "correct");
}

/**
 * Standard typing-test math: WPM assumes a "word" is 5 characters.
 * - wpm counts only characters currently correct in the typed prefix.
 * - rawWpm counts every typed character regardless of correctness.
 * - accuracy is computed from the full keystroke log (a char later fixed
 *   with backspace still counts as a mistake that was made).
 */
export function computeStats(params: {
  typed: string;
  target: string;
  startedAt: number;
  now: number;
  keystrokes: Keystroke[];
}): RaceStats {
  const { typed, target, startedAt, now, keystrokes } = params;
  const elapsedMs = Math.max(1, now - startedAt);
  const minutes = elapsedMs / 60000;

  const statuses = getCharStatuses(target, typed);
  const correctChars = statuses.filter((s) => s === "correct").length;
  const incorrectChars = statuses.filter((s) => s === "incorrect").length;

  const wpm = correctChars / 5 / minutes;
  const rawWpm = typed.length / 5 / minutes;

  const totalKeystrokes = keystrokes.length;
  const correctKeystrokes = keystrokes.reduce(
    (sum, k) => sum + (k.correct ? 1 : 0),
    0
  );
  const accuracy =
    totalKeystrokes === 0 ? 100 : (correctKeystrokes / totalKeystrokes) * 100;

  return { wpm, rawWpm, accuracy, correctChars, incorrectChars, elapsedMs };
}
