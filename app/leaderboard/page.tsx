import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { QUOTES } from "@/lib/quotes";
import { TestMode } from "@/lib/generated/prisma/client";

type Period = "today" | "week" | "all";

function periodStart(period: Period): Date | undefined {
  const now = new Date();
  if (period === "today") {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  if (period === "week") {
    return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  }
  return undefined;
}

const PERIOD_LABELS: Record<Period, string> = {
  today: "Aujourd'hui",
  week: "Cette semaine",
  all: "Total",
};

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ quoteId?: string; period?: string }>;
}) {
  const params = await searchParams;
  const period: Period =
    params.period === "today" || params.period === "week" ? params.period : "all";
  const quoteId = params.quoteId ?? QUOTES[0].id;

  const [generalEntries, quoteEntries] = await Promise.all([
    prisma.test.groupBy({
      by: ["userId"],
      where: { createdAt: { gte: periodStart(period) } },
      _max: { wpm: true },
      orderBy: { _max: { wpm: "desc" } },
      take: 20,
    }),
    prisma.leaderboard.findMany({
      where: { quoteId, mode: TestMode.QUOTE },
      orderBy: { wpm: "desc" },
      take: 20,
      include: { user: true },
    }),
  ]);

  const generalUserIds = generalEntries.map((e) => e.userId);
  const generalUsers = await prisma.user.findMany({
    where: { id: { in: generalUserIds } },
  });
  const handleById = new Map(generalUsers.map((u) => [u.id, u.handle]));

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-4 py-10">
      <div>
        <h1 className="text-2xl font-bold">Classement</h1>
        <p className="text-sm text-zinc-500">Les meilleurs coureurs de TypeSprint.</p>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">Classement général</h2>
          <div className="flex gap-2 text-sm">
            {(Object.keys(PERIOD_LABELS) as Period[]).map((p) => (
              <Link
                key={p}
                href={`/leaderboard?period=${p}&quoteId=${quoteId}`}
                className={`rounded-full px-3 py-1 ${
                  p === period
                    ? "bg-blue-600 text-white"
                    : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                }`}
              >
                {PERIOD_LABELS[p]}
              </Link>
            ))}
          </div>
        </div>

        <LeaderboardTable
          rows={generalEntries.map((entry, i) => ({
            rank: i + 1,
            handle: handleById.get(entry.userId) ?? "?",
            wpm: entry._max.wpm ?? 0,
          }))}
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Par citation</h2>

        <form method="get" className="flex gap-2">
          <input type="hidden" name="period" value={period} />
          <select
            name="quoteId"
            defaultValue={quoteId}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            {QUOTES.map((q) => (
              <option key={q.id} value={q.id}>
                {q.author} — {q.content.slice(0, 40)}…
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Filtrer
          </button>
        </form>

        <LeaderboardTable
          rows={quoteEntries.map((entry, i) => ({
            rank: i + 1,
            handle: entry.user.handle,
            wpm: entry.wpm,
          }))}
        />
      </section>
    </main>
  );
}

function LeaderboardTable({
  rows,
}: {
  rows: { rank: number; handle: string; wpm: number }[];
}) {
  if (rows.length === 0) {
    return <p className="text-sm text-zinc-500">Aucun résultat pour l&apos;instant.</p>;
  }

  return (
    <ol className="flex flex-col gap-1.5">
      {rows.map((row) => (
        <li
          key={`${row.rank}-${row.handle}`}
          className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2 text-sm dark:bg-zinc-800/60"
        >
          <span className="flex items-center gap-3">
            <span className="w-5 font-semibold text-zinc-500">{row.rank}.</span>
            <span className="font-medium">{row.handle}</span>
          </span>
          <span className="tabular-nums text-zinc-500">{Math.round(row.wpm)} wpm</span>
        </li>
      ))}
    </ol>
  );
}
