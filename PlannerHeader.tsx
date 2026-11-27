"use client";

import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import { LogOut, Moon, RefreshCw, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export type TaskFilterTab = "today" | "upcoming" | "completed";

interface PlannerHeaderProps {
  userName?: string | null;
  activeTab: TaskFilterTab;
  onTabChange: (tab: TaskFilterTab) => void;
  counts: Record<TaskFilterTab, number>;
  isRefreshing: boolean;
  onRefresh: () => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 11) return "Selamat Pagi";
  if (hour < 15) return "Selamat Siang";
  if (hour < 18) return "Selamat Sore";
  return "Selamat Malam";
}

function getFormattedToday(): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

const TABS: { id: TaskFilterTab; label: string }[] = [
  { id: "today", label: "Hari Ini" },
  { id: "upcoming", label: "Mendatang" },
  { id: "completed", label: "Selesai" },
];

export function PlannerHeader({
  userName,
  activeTab,
  onTabChange,
  counts,
  isRefreshing,
  onRefresh,
}: PlannerHeaderProps) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const prefersDark =
      saved === "dark" ||
      (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", prefersDark);
    setIsDark(prefersDark);
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    document.documentElement.classList.toggle("dark", nextDark);
    localStorage.setItem("theme", nextDark ? "dark" : "light");
    setIsDark(nextDark);
  };

  const firstName = userName?.trim().split(/\s+/)[0];

  return (
    <header className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            {getFormattedToday()}
          </p>
          <h1 className="mt-0.5 truncate text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
            {getGreeting()}
            {firstName ? `, ${firstName}` : ""}
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Sinkronkan ulang"
            aria-label="Sinkronkan ulang"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 transition hover:bg-neutral-100 disabled:opacity-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? "Mode Terang" : "Mode Gelap"}
            aria-label={isDark ? "Mode Terang" : "Mode Gelap"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 transition hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => signOut()}
            title="Logout"
            aria-label="Logout"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 transition hover:bg-neutral-100 hover:text-red-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-red-400"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <nav
        aria-label="Filter tugas"
        className="grid grid-cols-3 gap-1 rounded-xl bg-neutral-200/70 p-1 dark:bg-neutral-900"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-all",
                isActive
                  ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-neutral-50"
                  : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] leading-none tabular-nums",
                  isActive
                    ? "bg-neutral-100 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200"
                    : "bg-neutral-300/60 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400"
                )}
              >
                {counts[tab.id]}
              </span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
