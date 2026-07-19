interface RaceControlsProps {
  onRestart: () => void;
  onNextText: () => void;
}

/**
 * Always visible (idle, racing, or finished) so it's reachable the same
 * way at any point: Tab from the typing input lands here first, Enter
 * activates it — no need to finish a bad run before restarting.
 */
export function RaceControls({ onRestart, onNextText }: RaceControlsProps) {
  return (
    <div className="flex gap-2">
      <button
        onClick={onRestart}
        className="rounded-full border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
      >
        ↻ Recommencer
      </button>
      <button
        onClick={onNextText}
        className="rounded-full border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
      >
        ⏭ Texte suivant
      </button>
    </div>
  );
}
