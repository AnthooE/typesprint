"use client";

import dynamic from "next/dynamic";

// The race picks a random quote on mount; loading it client-only avoids a
// server/client hydration mismatch on that random pick.
const GameClient = dynamic(
  () => import("@/components/race/GameClient").then((m) => m.GameClient),
  {
    ssr: false,
    loading: () => (
      <main className="flex flex-1 items-center justify-center">
        <p className="text-zinc-500">Chargement...</p>
      </main>
    ),
  }
);

export default function Home() {
  return <GameClient />;
}
