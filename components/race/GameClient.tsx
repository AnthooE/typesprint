"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getRandomQuote, type Quote } from "@/lib/quotes";
import { useTypingEngine } from "@/lib/typing/useTypingEngine";
import {
  useBotRunners,
  estimateBotFinishMs,
  type BotConfig,
} from "@/lib/typing/useBotRunners";
import { PLAYER_COLOR, BOT_COLORS, type RacerVisual } from "@/lib/typing/racers";
import { TextDisplay } from "@/components/race/TextDisplay";
import { RaceTrack } from "@/components/race/RaceTrack";
import { StatsBar } from "@/components/race/StatsBar";
import {
  ResultsScreen,
  type RankedRacer,
  type SubmissionStatus,
} from "@/components/race/ResultsScreen";
import { BotConfigPanel } from "@/components/race/BotConfigPanel";
import { submitTestResult } from "@/lib/race/submitTestResult";

export type CurrentUser = { id: string; handle: string } | null;

const INITIAL_BOTS: BotConfig[] = [
  { id: "bot-60", label: "Bot 60", speedMpm: 60, enabled: true },
  { id: "bot-90", label: "Bot 90", speedMpm: 90, enabled: true },
  { id: "bot-120", label: "Bot 120", speedMpm: 120, enabled: true },
];

export function GameClient({ user }: { user: CurrentUser }) {
  // GameClient is only ever mounted client-side (see app/page.tsx, which
  // loads it with ssr:false), so picking a random quote synchronously here
  // never has a server-rendered value to mismatch during hydration.
  const [quote, setQuote] = useState<Quote>(() => getRandomQuote());
  const [bots, setBots] = useState<BotConfig[]>(INITIAL_BOTS);
  const [submissionStatus, setSubmissionStatus] = useState<SubmissionStatus>(null);
  const [resetToken, setResetToken] = useState(0);
  const submittedForRef = useRef<number | null>(null);

  const text = quote.content;
  const engine = useTypingEngine(text);
  const botStates = useBotRunners(bots, text.length, engine.status === "racing");

  useEffect(() => {
    if (engine.status !== "finished") return;
    if (engine.startedAt === null || engine.finishedAt === null) return;
    if (submittedForRef.current === engine.finishedAt) return;
    submittedForRef.current = engine.finishedAt;

    if (!user) {
      // Bounce through a microtask: setState must not happen synchronously
      // in the effect body (react-hooks/set-state-in-effect).
      Promise.resolve().then(() => setSubmissionStatus("anonymous"));
      return;
    }

    submitTestResult({
      quoteId: quote.id,
      startedAt: engine.startedAt,
      finishedAt: engine.finishedAt,
      typed: engine.typed,
      keystrokes: engine.keystrokes,
      backspaceCount: engine.backspaceCount,
    }).then((result) => {
      setSubmissionStatus(
        result.success ? (result.isPersonalBest ? "best" : "saved") : "error"
      );
    });
  }, [
    engine.status,
    engine.startedAt,
    engine.finishedAt,
    engine.typed,
    engine.keystrokes,
    engine.backspaceCount,
    user,
    quote.id,
  ]);

  const handleToggleBot = (id: string) => {
    if (engine.status !== "idle") return;
    setBots((prev) =>
      prev.map((b) => (b.id === id ? { ...b, enabled: !b.enabled } : b))
    );
  };

  const handleNextText = () => {
    setQuote(getRandomQuote(quote.id));
    setSubmissionStatus(null);
    submittedForRef.current = null;
    setResetToken((t) => t + 1);
    engine.reset();
  };

  const handleReplaySameText = () => {
    setSubmissionStatus(null);
    submittedForRef.current = null;
    setResetToken((t) => t + 1);
    engine.reset();
  };

  const racers: RacerVisual[] = useMemo(() => {
    const player: RacerVisual = {
      id: "player",
      label: "Vous",
      color: PLAYER_COLOR,
      progress: engine.progress,
      isPlayer: true,
      moving: engine.status === "racing",
    };
    const botRacers: RacerVisual[] = botStates
      .filter((b) => bots.find((cfg) => cfg.id === b.id)?.enabled)
      .map((b, i) => ({
        id: b.id,
        label: b.label,
        color: BOT_COLORS[i % BOT_COLORS.length],
        progress: b.progress,
        isPlayer: false,
        moving: engine.status === "racing" && !b.finished,
      }));
    return [player, ...botRacers];
  }, [engine.progress, engine.status, botStates, bots]);

  const ranking: RankedRacer[] = useMemo(() => {
    if (
      engine.status !== "finished" ||
      engine.startedAt === null ||
      engine.finishedAt === null
    ) {
      return [];
    }
    const playerTimeMs = engine.finishedAt - engine.startedAt;
    const enabledBots = bots.filter((b) => b.enabled);
    const items: RankedRacer[] = [
      {
        id: "player",
        label: "Vous",
        color: PLAYER_COLOR,
        isPlayer: true,
        timeMs: playerTimeMs,
      },
      ...enabledBots.map((bot, i) => ({
        id: bot.id,
        label: bot.label,
        color: BOT_COLORS[i % BOT_COLORS.length],
        isPlayer: false,
        timeMs: estimateBotFinishMs(bot, text.length),
      })),
    ];
    return items.sort((a, b) => a.timeMs - b.timeMs);
  }, [engine.status, engine.startedAt, engine.finishedAt, bots, text.length]);

  return (
    <div className="min-h-full flex-1 bg-zinc-50 dark:bg-black">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-10">
        <header className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">TypeSprint</h1>
            <p className="text-sm text-zinc-500">
              Tapez le texte pour faire avancer votre coureur.
            </p>
          </div>
          {engine.status === "idle" && (
            <button
              onClick={handleNextText}
              className="shrink-0 rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              Nouveau texte
            </button>
          )}
        </header>

        <RaceTrack racers={racers} />

        <StatsBar stats={engine.liveStats} />

        {/* Always mounted (even once finished) so the input keeps keyboard
            focus and "Rejouer" stays exactly one Tab away — no click
            needed to restart. */}
        <TextDisplay
          text={text}
          typed={engine.typed}
          charStatuses={engine.charStatuses}
          disabled={false}
          onChangeValue={engine.handleChange}
          resetToken={resetToken}
        />
        <p className="text-sm text-zinc-500">
          {quote.author} — {quote.source}
        </p>
        {engine.status === "idle" && (
          <p className="text-sm text-zinc-400">
            Cliquez dans le texte et commencez à taper pour démarrer la
            course.
          </p>
        )}

        {engine.status === "finished" && (
          <ResultsScreen
            stats={engine.liveStats}
            ranking={ranking}
            submission={submissionStatus}
            onReplay={handleReplaySameText}
            onNextText={handleNextText}
          />
        )}

        <BotConfigPanel bots={bots} onToggle={handleToggleBot} />
      </main>
    </div>
  );
}
