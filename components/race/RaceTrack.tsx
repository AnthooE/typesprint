import { RunnerIcon } from "./RunnerIcon";
import type { RacerVisual } from "@/lib/typing/racers";

const RUNNER_SIZE = 30;

export function RaceTrack({ racers }: { racers: RacerVisual[] }) {
  return (
    <div className="flex flex-col gap-3">
      {racers.map((racer) => (
        <div key={racer.id} className="flex items-center gap-3">
          <span
            className="w-24 shrink-0 truncate text-sm font-medium"
            style={{ color: racer.color }}
          >
            {racer.label}
          </span>
          <div
            className="relative h-9 flex-1 rounded-full bg-zinc-100 dark:bg-zinc-800"
            style={{ paddingRight: `${RUNNER_SIZE}px` }}
          >
            <div className="absolute inset-y-0 right-0 w-px bg-zinc-300 dark:bg-zinc-600" />
            <div
              className="absolute top-1/2 -translate-y-1/2 transition-[left] duration-100 ease-linear"
              style={{ left: `${Math.min(racer.progress, 1) * 100}%` }}
            >
              <RunnerIcon color={racer.color} moving={racer.moving} size={RUNNER_SIZE} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
