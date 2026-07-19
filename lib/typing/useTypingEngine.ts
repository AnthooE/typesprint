import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  computeStats,
  getCharStatuses,
  isComplete,
  normalizeChar,
  type CharStatus,
  type Keystroke,
  type RaceStats,
} from "./engine";

export type RaceStatus = "idle" | "racing" | "finished";

const LIVE_TICK_MS = 200;

export function useTypingEngine(target: string) {
  const [typed, setTyped] = useState("");
  const [status, setStatus] = useState<RaceStatus>("idle");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const [keystrokes, setKeystrokes] = useState<Keystroke[]>([]);
  const [backspaceCount, setBackspaceCount] = useState(0);

  // Only ever touched inside the change handler, never read during render.
  const prevValueRef = useRef("");

  const reset = useCallback(() => {
    setTyped("");
    setStatus("idle");
    setStartedAt(null);
    setFinishedAt(null);
    setNow(null);
    setKeystrokes([]);
    setBackspaceCount(0);
    prevValueRef.current = "";
  }, []);

  // Force `now` to advance every tick while racing so live WPM/time keep
  // moving even between keystrokes (e.g. the player pauses).
  useEffect(() => {
    if (status !== "racing") return;
    const id = setInterval(() => setNow(performance.now()), LIVE_TICK_MS);
    return () => clearInterval(id);
  }, [status]);

  const handleChange = useCallback(
    (rawValue: string) => {
      if (status === "finished") return;

      const value = rawValue.slice(0, target.length);
      const prev = prevValueRef.current;
      const changeTime = performance.now();

      const isFirstKeystroke = status === "idle" && value.length > 0;
      if (isFirstKeystroke) {
        setStartedAt(changeTime);
        setStatus("racing");
      }

      if (value.length > prev.length) {
        const newKeystrokes: Keystroke[] = [];
        for (let i = prev.length; i < value.length; i++) {
          const typedChar = value[i];
          const targetChar = target[i];
          const correct =
            targetChar !== undefined &&
            normalizeChar(typedChar) === normalizeChar(targetChar);
          newKeystrokes.push({ char: typedChar, timestamp: changeTime, correct });
        }
        setKeystrokes((prevKeystrokes) => [...prevKeystrokes, ...newKeystrokes]);
      } else if (value.length < prev.length) {
        const removed = prev.length - value.length;
        setBackspaceCount((count) => count + removed);
      }

      prevValueRef.current = value;
      setTyped(value);
      setNow(changeTime);

      // Reaching the target length isn't enough — every character has to
      // be correct (TypeRacer/KeyHero-style), so an uncorrected mistake
      // keeps the race open until it's fixed.
      if (isComplete(target, value)) {
        setStatus("finished");
        setFinishedAt(changeTime);
      }
    },
    [status, target]
  );

  const charStatuses = useMemo<CharStatus[]>(
    () => getCharStatuses(target, typed),
    [target, typed]
  );

  const progress = target.length === 0 ? 0 : typed.length / target.length;

  const liveStats = useMemo<RaceStats>(() => {
    if (startedAt === null) {
      return {
        wpm: 0,
        rawWpm: 0,
        accuracy: 100,
        correctChars: 0,
        incorrectChars: 0,
        elapsedMs: 0,
      };
    }
    const effectiveNow = finishedAt ?? now ?? startedAt;
    return computeStats({ typed, target, startedAt, now: effectiveNow, keystrokes });
  }, [typed, target, startedAt, finishedAt, now, keystrokes]);

  return {
    typed,
    status,
    charStatuses,
    progress,
    liveStats,
    startedAt,
    finishedAt,
    keystrokes,
    backspaceCount,
    handleChange,
    reset,
  };
}
