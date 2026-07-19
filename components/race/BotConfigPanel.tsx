import type { BotConfig } from "@/lib/typing/useBotRunners";

interface BotConfigPanelProps {
  bots: BotConfig[];
  onToggle: (id: string) => void;
}

export function BotConfigPanel({ bots, onToggle }: BotConfigPanelProps) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
        Adversaires
      </span>
      <div className="flex flex-wrap gap-3">
        {bots.map((bot) => (
          <label
            key={bot.id}
            className="flex cursor-pointer items-center gap-2 rounded-full border border-zinc-200 px-3 py-1.5 text-sm dark:border-zinc-700"
          >
            <input
              type="checkbox"
              checked={bot.enabled}
              onChange={() => onToggle(bot.id)}
              className="accent-blue-600"
            />
            {bot.label} · {bot.speedMpm} mpm
          </label>
        ))}
      </div>
    </div>
  );
}
