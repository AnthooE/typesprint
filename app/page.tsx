import { getCurrentUser } from "@/lib/auth/session";
import { HomeClient } from "@/components/race/HomeClient";

export default async function Home() {
  const user = await getCurrentUser();

  return (
    <HomeClient
      user={user ? { id: user.id, handle: user.handle } : null}
    />
  );
}
