import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { LogoutButton } from "./LogoutButton";

export async function NavBar() {
  const user = await getCurrentUser();

  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <nav className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-4 text-sm font-medium">
          <Link href="/">Jouer</Link>
          <Link href="/leaderboard" className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
            Classement
          </Link>
        </div>

        <div className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              <Link href="/profile" className="font-medium">
                {user.handle}
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
                Se connecter
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-blue-600 px-4 py-1.5 font-medium text-white transition-colors hover:bg-blue-700"
              >
                Créer un compte
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
