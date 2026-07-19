import type { Keystroke } from "./engine";

const CHARS_PER_WORD = 5;
const CONSISTENCY_WINDOW_MS = 1000;
const BURST_WINDOW_MS = 3000;

/**
 * Consistency score (0-100): how steady the typing speed was, bucketed into
 * fixed windows. 100 = perfectly even pace, lower = speed varied a lot.
 * Same spirit as the metric popularized by typing-test sites, not a byte-for-
 * byte reproduction of any specific one's formula.
 */
export function computeConsistency(
  keystrokes: Keystroke[],
  startedAt: number,
  finishedAt: number
): number | null {
  const durationMs = finishedAt - startedAt;
  if (durationMs < CONSISTENCY_WINDOW_MS * 2 || keystrokes.length === 0) return null;

  const bucketCount = Math.ceil(durationMs / CONSISTENCY_WINDOW_MS);
  const charsPerBucket = new Array<number>(bucketCount).fill(0);

  for (const k of keystrokes) {
    const offset = k.timestamp - startedAt;
    const bucket = Math.min(bucketCount - 1, Math.max(0, Math.floor(offset / CONSISTENCY_WINDOW_MS)));
    charsPerBucket[bucket] += 1;
  }

  const wpmPerBucket = charsPerBucket.map(
    (chars) => chars / CHARS_PER_WORD / (CONSISTENCY_WINDOW_MS / 60000)
  );
  const mean = wpmPerBucket.reduce((sum, v) => sum + v, 0) / wpmPerBucket.length;
  if (mean === 0) return null;

  const variance =
    wpmPerBucket.reduce((sum, v) => sum + (v - mean) ** 2, 0) / wpmPerBucket.length;
  const stddev = Math.sqrt(variance);

  const consistency = 100 * (1 - stddev / mean);
  return Math.max(0, Math.min(100, consistency));
}

/** Highest WPM sustained over any rolling window (peak speed, not average). */
export function computeBurstWpm(keystrokes: Keystroke[], windowMs = BURST_WINDOW_MS): number | null {
  if (keystrokes.length === 0) return null;

  let best = 0;
  for (const anchor of keystrokes) {
    const windowStart = anchor.timestamp - windowMs;
    const charsInWindow = keystrokes.filter(
      (k) => k.timestamp > windowStart && k.timestamp <= anchor.timestamp
    ).length;
    const wpm = charsInWindow / CHARS_PER_WORD / (windowMs / 60000);
    if (wpm > best) best = wpm;
  }

  return best;
}
