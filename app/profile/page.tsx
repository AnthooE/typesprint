import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [aggregate, tests] = await Promise.all([
    prisma.test.aggregate({
      where: { userId: user.id },
      _count: true,
      _avg: { wpm: true, accuracy: true },
      _max: { wpm: true },
    }),
    prisma.test.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: { quote: true },
    }),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-10">
      <div>
        <h1 className="text-2xl font-bold">{user.handle}</h1>
        <p className="text-sm text-zinc-500">{user.email}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatBlock label="Courses" value={aggregate._count} />
        <StatBlock
          label="Meilleur WPM"
          value={aggregate._max.wpm ? Math.round(aggregate._max.wpm) : "—"}
        />
        <StatBlock
          label="WPM moyen"
          value={aggregate._avg.wpm ? Math.round(aggregate._avg.wpm) : "—"}
        />
        <StatBlock
          label="Précision moyenne"
          value={aggregate._avg.accuracy ? `${aggregate._avg.accuracy.toFixed(0)}%` : "—"}
        />
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Historique</h2>
        {tests.length === 0 ? (
          <p className="text-sm text-zinc-500">
            Aucune course enregistrée pour l&apos;instant — jouez une partie !
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-200 text-left text-zinc-500 dark:border-zinc-800">
                <tr>
                  <th className="px-3 py-2 font-medium">Date</th>
                  <th className="px-3 py-2 font-medium">Citation</th>
                  <th className="px-3 py-2 font-medium">WPM</th>
                  <th className="px-3 py-2 font-medium">Précision</th>
                </tr>
              </thead>
              <tbody>
                {tests.map((test) => (
                  <tr key={test.id} className="border-b border-zinc-100 last:border-0 dark:border-zinc-900">
                    <td className="px-3 py-2 whitespace-nowrap text-zinc-500">
                      {formatDate(test.createdAt)}
                    </td>
                    <td className="max-w-xs truncate px-3 py-2">
                      {test.quote?.author ?? "—"}
                    </td>
                    <td className="px-3 py-2 tabular-nums">{Math.round(test.wpm)}</td>
                    <td className="px-3 py-2 tabular-nums">{test.accuracy.toFixed(0)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}

function StatBlock({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg bg-zinc-50 p-3 text-center dark:bg-zinc-800/60">
      <div className="text-2xl font-bold tabular-nums">{value}</div>
      <div className="text-xs uppercase tracking-wide text-zinc-500">{label}</div>
    </div>
  );
}
