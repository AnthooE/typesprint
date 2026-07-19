"use client";

import dynamic from "next/dynamic";
import type { CurrentUser } from "./GameClient";

// The race picks a random quote on mount; loading it client-only avoids a
// server/client hydration mismatch on that random pick. ssr:false requires
// this dynamic() call to live in a Client Component (Next.js restriction),
// which is why this thin wrapper exists instead of doing it in app/page.tsx.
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

export function HomeClient({ user }: { user: CurrentUser }) {
  return <GameClient user={user} />;
}
