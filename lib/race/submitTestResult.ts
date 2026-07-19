"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import { computeStats, isComplete, type Keystroke } from "@/lib/typing/engine";
import { computeConsistency, computeBurstWpm } from "@/lib/typing/stats";
import { TestMode } from "@/lib/generated/prisma/client";

// Physically implausible ceiling (world-record sustained WPM is ~200-220).
const MAX_PLAUSIBLE_WPM = 350;

export interface SubmitTestInput {
  quoteId: string;
  startedAt: number;
  finishedAt: number;
  typed: string;
  keystrokes: Keystroke[];
  backspaceCount: number;
}

export type SubmitTestResult =
  | { success: true; isPersonalBest: boolean }
  | { success: false; error: string };

/**
 * Nothing the client claims (wpm, accuracy, "I finished") is trusted as-is.
 * Everything is recomputed here from the raw keystroke log using the same
 * pure functions the live UI uses (lib/typing/engine.ts), then checked for
 * basic physical plausibility.
 *
 * This is a coherence check, not a cryptographic anti-cheat: a determined
 * client could still fabricate a whole fake keystroke log, since timing
 * isn't challenged by the server at race start. Real anti-cheat would need
 * a server-issued start token — out of scope for now (the keystroke log
 * existing at all is what future cheat-detection work would build on).
 */
export async function submitTestResult(input: SubmitTestInput): Promise<SubmitTestResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "Non connecté." };
  }

  const quote = await prisma.quote.findUnique({ where: { id: input.quoteId } });
  if (!quote) {
    return { success: false, error: "Citation introuvable." };
  }

  const durationMs = input.finishedAt - input.startedAt;
  if (durationMs <= 0) {
    return { success: false, error: "Durée de course invalide." };
  }
  // Same rule the client enforces to allow finishing at all (TypeRacer/
  // KeyHero-style: exact match required, not just the right length) — the
  // server re-checks it instead of trusting the client's "I'm done".
  if (!isComplete(quote.content, input.typed)) {
    return { success: false, error: "Course non terminée." };
  }

  const isMonotonic = input.keystrokes.every(
    (k, i) => i === 0 || k.timestamp >= input.keystrokes[i - 1].timestamp
  );
  const withinBounds = input.keystrokes.every(
    (k) => k.timestamp >= input.startedAt && k.timestamp <= input.finishedAt
  );
  // Every character in the final string had to be typed at least once —
  // fewer logged keystrokes than final length (minus corrections) is
  // impossible for a genuine run.
  const plausibleKeystrokeCount = input.keystrokes.length >= input.typed.length;

  if (!isMonotonic || !withinBounds || !plausibleKeystrokeCount) {
    return { success: false, error: "Journal de frappes incohérent." };
  }

  const stats = computeStats({
    typed: input.typed,
    target: quote.content,
    startedAt: input.startedAt,
    now: input.finishedAt,
    keystrokes: input.keystrokes,
  });

  if (stats.wpm > MAX_PLAUSIBLE_WPM) {
    return { success: false, error: "Score jugé implausible." };
  }

  const consistency = computeConsistency(input.keystrokes, input.startedAt, input.finishedAt);
  const burstWpm = computeBurstWpm(input.keystrokes);
  const totalActions = input.keystrokes.length + input.backspaceCount;
  const backspacePct = totalActions > 0 ? (input.backspaceCount / totalActions) * 100 : 0;

  await prisma.test.create({
    data: {
      userId: user.id,
      quoteId: quote.id,
      mode: TestMode.QUOTE,
      startedAt: new Date(input.startedAt),
      endedAt: new Date(input.finishedAt),
      durationMs: Math.round(durationMs),
      wpm: stats.wpm,
      rawWpm: stats.rawWpm,
      accuracy: stats.accuracy,
      consistency,
      burstWpm,
      backspacePct,
    },
  });

  const existingBest = await prisma.leaderboard.findUnique({
    where: {
      quoteId_userId_mode: {
        quoteId: quote.id,
        userId: user.id,
        mode: TestMode.QUOTE,
      },
    },
  });

  const isPersonalBest = !existingBest || stats.wpm > existingBest.wpm;
  if (isPersonalBest) {
    await prisma.leaderboard.upsert({
      where: {
        quoteId_userId_mode: {
          quoteId: quote.id,
          userId: user.id,
          mode: TestMode.QUOTE,
        },
      },
      update: { wpm: stats.wpm, accuracy: stats.accuracy },
      create: {
        quoteId: quote.id,
        userId: user.id,
        mode: TestMode.QUOTE,
        wpm: stats.wpm,
        accuracy: stats.accuracy,
      },
    });
  }

  return { success: true, isPersonalBest };
}
