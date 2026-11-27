import { getServerSession } from "next-auth";
import { CalendarCheck2 } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { AuthButton } from "@/components/auth/AuthButton";
import { DailyPlannerClient } from "@/components/planner/DailyPlannerClient";

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  const isAuthenticated =
    Boolean(session?.accessToken) && session?.error !== "RefreshAccessTokenError";

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm space-y-6 rounded-2xl border border-neutral-200 bg-white p-6 text-center shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
            <CalendarCheck2 className="h-6 w-6" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
              Personal Daily Planner
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Kelola tugas harian &amp; jadwal Google Calendar Anda dalam satu tempat.
            </p>
          </div>

          <div className="flex justify-center">
            <AuthButton />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main>
      <DailyPlannerClient userName={session?.user?.name} />
    </main>
  );
}
