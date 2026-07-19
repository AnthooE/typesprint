import type { RaceStats } from "@/lib/typing/engine";

function formatTime(ms: number): string {
  const totalSeconds = ms / 1000;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = (totalSeconds % 60).toFixed(1).padStart(4, "0");
  return `${minutes}:${seconds}`;
}

export function StatsBar({ stats }: { stats: RaceStats }) {
  return (
    <div className="flex flex-wrap gap-6">
      <Stat label="WPM" value={Math.round(stats.wpm)} />
      <Stat label="Précision" value={`${stats.accuracy.toFixed(0)}%`} />
      <Stat label="Temps" value={formatTime(stats.elapsedMs)} />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col">
      <span className="text-xs uppercase tracking-wide text-zinc-500">
        {label}
      </span>
      <span className="text-lg font-semibold tabular-nums">{value}</span>
    </div>
  );
}
