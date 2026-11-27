"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import { LogIn, LogOut, Loader2, AlertCircle } from "lucide-react";

export function AuthButton() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-4 py-2 text-sm text-neutral-500">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Memeriksa sesi...</span>
      </div>
    );
  }

  if (session) {
    const hasRefreshError = session.error === "RefreshAccessTokenError";

    return (
      <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-neutral-900">
              {session.user?.name ?? "Pengguna Google"}
            </p>
            <p className="truncate text-xs text-neutral-500">
              {session.user?.email}
            </p>
          </div>

          <button
            type="button"
            onClick={() => signOut()}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>

        {hasRefreshError && (
          <div className="flex items-center justify-between gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            <span className="inline-flex items-center gap-1.5">
              <AlertCircle className="h-4 w-4 shrink-0" />
              Sesi Google kedaluwarsa. Silakan login ulang.
            </span>
            <button
              type="button"
              onClick={() => signIn("google")}
              className="font-semibold underline"
            >
              Login ulang
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => signIn("google")}
      className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800"
    >
      <LogIn className="h-4 w-4" />
      <span>Login dengan Google</span>
    </button>
  );
}
