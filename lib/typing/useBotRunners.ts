import { useEffect, useRef, useState } from "react";

export interface BotConfig {
  id: string;
  label: string;
  /** Target speed in "mots par minute" (1 mot = 5 caractères, convention standard). */
  speedMpm: number;
  enabled: boolean;
}

export interface BotRunnerState {
  id: string;
  label: string;
  speedMpm: number;
  progress: number; // 0..1
  finished: boolean;
}

export const CHARS_PER_WORD = 5;

const JITTER_STEP = 0.03; // max random-walk step per tick, as a fraction of base speed
const JITTER_MIN = 0.85;
const JITTER_MAX = 1.15;
const TICK_MS = 50;

/**
 * Animates bot progress along the race track. Bots move at their configured
 * MPM with a small random-walk jitter on top so they don't look robotic;
 * position is only ever incremented, so movement stays monotonic.
 *
 * `bots` must be a referentially-stable array (e.g. memoized by the caller)
 * — its identity changing restarts every bot from 0.
 */
export function useBotRunners(
  bots: BotConfig[],
  textLength: number,
  isRacing: boolean
): BotRunnerState[] {
  const [progressById, setProgressById] = useState<Record<string, number>>({});
  // Speed jitter is animation-internal state, not something anything ever
  // renders, so it's fine to keep it in a ref (only touched inside the effect).
  const speedFactorRef = useRef<Record<string, number>>({});
  const lastTickRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isRacing) return;

    // Reset happens on the interval's first tick (not synchronously in the
    // effect body) so bot state changes only ever come from a timer
    // callback, never directly from the effect itself.
    let initialized = false;

    const interval = setInterval(() => {
      const now = performance.now();

      if (!initialized) {
        initialized = true;
        lastTickRef.current = now;
        const initialFactors: Record<string, number> = {};
        const initialProgress: Record<string, number> = {};
        for (const bot of bots) {
          initialFactors[bot.id] = 1;
          initialProgress[bot.id] = 0;
        }
        speedFactorRef.current = initialFactors;
        setProgressById(initialProgress);
        return;
      }

      const dtSec = (now - (lastTickRef.current ?? now)) / 1000;
      lastTickRef.current = now;

      setProgressById((prev) => {
        const next = { ...prev };
        for (const bot of bots) {
          if (!bot.enabled) continue;
          const current = next[bot.id] ?? 0;
          if (current >= 1) continue;

          const charsPerSec = (bot.speedMpm * CHARS_PER_WORD) / 60;

          let factor = speedFactorRef.current[bot.id] ?? 1;
          factor += (Math.random() - 0.5) * 2 * JITTER_STEP;
          factor = Math.min(JITTER_MAX, Math.max(JITTER_MIN, factor));
          speedFactorRef.current[bot.id] = factor;

          const increment =
            textLength > 0 ? (charsPerSec * factor * dtSec) / textLength : 0;
          next[bot.id] = Math.min(1, current + increment);
        }
        return next;
      });
    }, TICK_MS);

    return () => clearInterval(interval);
  }, [isRacing, bots, textLength]);

  return bots.map((bot) => {
    const progress = bot.enabled ? progressById[bot.id] ?? 0 : 0;
    return {
      id: bot.id,
      label: bot.label,
      speedMpm: bot.speedMpm,
      progress,
      finished: progress >= 1,
    };
  });
}

/** Deterministic average finish time, used for final ranking (ignores jitter). */
export function estimateBotFinishMs(bot: BotConfig, textLength: number): number {
  const charsPerSec = (bot.speedMpm * CHARS_PER_WORD) / 60;
  if (charsPerSec <= 0) return Infinity;
  return (textLength / charsPerSec) * 1000;
}
