import Link from "next/link";
import type { RaceStats } from "@/lib/typing/engine";

export interface RankedRacer {
  id: string;
  label: string;
  color: string;
  isPlayer: boolean;
  timeMs: number;
}

export type SubmissionStatus = "anonymous" | "saved" | "best" | "error" | null;

interface ResultsScreenProps {
  stats: RaceStats;
  ranking: RankedRacer[];
  submission: SubmissionStatus;
  onReplay: () => void;
  onNextText: () => void;
}

function formatDuration(ms: number): string {
  if (!Number.isFinite(ms)) return "—";
  return `${(ms / 1000).toFixed(1)} s`;
}

export function ResultsScreen({
  stats,
  ranking,
  submission,
  onReplay,
  onNextText,
}: ResultsScreenProps) {
  const playerPlace = ranking.findIndex((r) => r.isPlayer) + 1;

  return (
    <div className="flex flex-col gap-6 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <div>
        <p className="text-sm text-zinc-500">Course terminée</p>
        <h2 className="text-2xl font-bold">
          {playerPlace === 1 ? "Victoire !" : `${playerPlace}e place`}
        </h2>
      </div>

      {submission === "best" && (
        <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
          Nouveau record personnel sur cette citation !
        </p>
      )}
      {submission === "anonymous" && (
        <p className="text-sm text-zinc-500">
          <Link href="/signup" className="font-medium text-blue-600 dark:text-blue-400">
            Créez un compte
          </Link>{" "}
          pour enregistrer vos résultats et grimper au classement.
        </p>
      )}
      {submission === "error" && (
        <p className="text-sm text-zinc-400">Résultat non enregistré.</p>
      )}

      <div className="grid grid-cols-3 gap-4">
        <StatBlock label="WPM" value={Math.round(stats.wpm)} />
        <StatBlock label="WPM brut" value={Math.round(stats.rawWpm)} />
        <StatBlock label="Précision" value={`${stats.accuracy.toFixed(0)}%`} />
      </div>

      <ol className="flex flex-col gap-2">
        {ranking.map((racer, i) => (
          <li
            key={racer.id}
            className={`flex items-center justify-between rounded-lg px-3 py-2 ${
              racer.isPlayer
                ? "bg-blue-50 dark:bg-blue-950/40"
                : "bg-zinc-50 dark:bg-zinc-800/60"
            }`}
          >
            <span className="flex items-center gap-2">
              <span className="w-5 text-sm font-semibold text-zinc-500">
                {i + 1}.
              </span>
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: racer.color }}
              />
              <span className="font-medium">{racer.label}</span>
            </span>
            <span className="text-sm text-zinc-500">
              {formatDuration(racer.timeMs)}
            </span>
          </li>
        ))}
      </ol>

      <div className="flex gap-3">
        <button
          onClick={onReplay}
          className="rounded-full bg-blue-600 px-6 py-2.5 font-medium text-white transition-colors hover:bg-blue-700"
        >
          Rejouer
        </button>
        <button
          onClick={onNextText}
          className="rounded-full border border-zinc-300 px-6 py-2.5 font-medium transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          Texte suivant
        </button>
      </div>
    </div>
  );
}

function StatBlock({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg bg-zinc-50 p-3 text-center dark:bg-zinc-800/60">
      <div className="text-2xl font-bold tabular-nums">{value}</div>
      <div className="text-xs uppercase tracking-wide text-zinc-500">
        {label}
      </div>
    </div>
  );
}
