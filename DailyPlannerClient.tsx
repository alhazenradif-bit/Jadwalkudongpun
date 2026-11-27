"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Plus } from "lucide-react";
import { PlannerHeader, type TaskFilterTab } from "@/components/planner/PlannerHeader";
import {
  QuickAddTask,
  type QuickAddSubmitPayload,
} from "@/components/planner/QuickAddTask";
import { TaskItem } from "@/components/planner/TaskItem";
import type { PlannerTask } from "@/types/task";

interface DailyPlannerClientProps {
  userName?: string | null;
}

function getLocalTodayString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function DailyPlannerClient({ userName }: DailyPlannerClientProps) {
  const [tasks, setTasks] = useState<PlannerTask[]>([]);
  const [activeTab, setActiveTab] = useState<TaskFilterTab>("today");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchTasks = useCallback(async (showSpinner = false) => {
    if (showSpinner) setIsRefreshing(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/tasks", { cache: "no-store" });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Gagal memuat daftar tugas.");
      }

      setTasks(data.tasks ?? []);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Terjadi kesalahan saat memuat tugas."
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const todayStr = getLocalTodayString();

  const { filteredTasks, counts } = useMemo(() => {
    const todayList: PlannerTask[] = [];
    const upcomingList: PlannerTask[] = [];
    const completedList: PlannerTask[] = [];

    for (const task of tasks) {
      if (task.status === "completed") {
        completedList.push(task);
        continue;
      }

      if (!task.dueDate || task.dueDate <= todayStr) {
        todayList.push(task);
      } else {
        upcomingList.push(task);
      }
    }

    const bySchedule = (a: PlannerTask, b: PlannerTask) => {
      if (a.startTime && b.startTime) {
        return a.startTime.localeCompare(b.startTime);
      }
      if (a.startTime) return -1;
      if (b.startTime) return 1;
      return 0;
    };

    todayList.sort(bySchedule);
    upcomingList.sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));

    const map: Record<TaskFilterTab, PlannerTask[]> = {
      today: todayList,
      upcoming: upcomingList,
      completed: completedList,
    };

    return {
      filteredTasks: map[activeTab],
      counts: {
        today: todayList.length,
        upcoming: upcomingList.length,
        completed: completedList.length,
      },
    };
  }, [tasks, activeTab, todayStr]);

  const handleQuickAdd = async (payload: QuickAddSubmitPayload): Promise<boolean> => {
    setErrorMessage(null);
    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Gagal menambahkan tugas.");
      }

      setTasks((prev) => [data.task as PlannerTask, ...prev]);
      return true;
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal menambahkan tugas."
      );
      return false;
    }
  };

  // Optimistic UI Update untuk toggle status checkbox
  const handleToggleStatus = async (task: PlannerTask) => {
    const nextStatus = task.status === "completed" ? "needsAction" : "completed";
    const previousTasks = tasks;

    setTasks((prev) =>
      prev.map((item) =>
        item.id === task.id
          ? {
              ...item,
              status: nextStatus,
              completedAt:
                nextStatus === "completed" ? new Date().toISOString() : undefined,
            }
          : item
      )
    );

    try {
      const response = await fetch(`/api/tasks/${encodeURIComponent(task.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? "Gagal memperbarui status tugas.");
      }
    } catch (error) {
      // Rollback jika API gagal
      setTasks(previousTasks);
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal memperbarui status tugas."
      );
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    const previousTasks = tasks;
    setTasks((prev) => prev.filter((item) => item.id !== taskId));

    try {
      const response = await fetch(`/api/tasks/${encodeURIComponent(taskId)}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? "Gagal menghapus tugas.");
      }
    } catch (error) {
      setTasks(previousTasks);
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal menghapus tugas."
      );
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-2xl px-4 pb-28 pt-6 sm:px-6 sm:pb-12 sm:pt-10">
      <div className="space-y-6">
        <PlannerHeader
          userName={userName}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          counts={counts}
          isRefreshing={isRefreshing}
          onRefresh={() => fetchTasks(true)}
        />

        {errorMessage && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Quick Add Trigger (Desktop) / Expanded Form */}
        {isQuickAddOpen ? (
          <QuickAddTask
            isOpen={isQuickAddOpen}
            onClose={() => setIsQuickAddOpen(false)}
            onSubmit={handleQuickAdd}
          />
        ) : (
          <button
            type="button"
            onClick={() => setIsQuickAddOpen(true)}
            className="hidden min-h-[46px] w-full items-center gap-2.5 rounded-2xl border border-dashed border-neutral-300 bg-white/70 px-4 text-sm font-medium text-neutral-500 transition hover:border-neutral-400 hover:bg-white hover:text-neutral-800 sm:flex dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:bg-neutral-900 dark:hover:text-neutral-200"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah tugas baru...</span>
          </button>
        )}

        {/* Daftar Tugas */}
        <section aria-label="Daftar tugas" className="space-y-2.5">
          {isLoading ? (
            <div className="space-y-2.5">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-[68px] animate-pulse rounded-2xl border border-neutral-200/70 bg-white dark:border-neutral-800/70 dark:bg-neutral-900"
                />
              ))}
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 py-12 text-center dark:border-neutral-800">
              <CheckCircle2 className="h-8 w-8 text-neutral-300 dark:text-neutral-700" />
              <p className="mt-2 text-sm font-medium text-neutral-600 dark:text-neutral-400">
                {activeTab === "today" && "Belum ada tugas untuk hari ini."}
                {activeTab === "upcoming" && "Tidak ada tugas mendatang."}
                {activeTab === "completed" && "Belum ada tugas yang selesai."}
              </p>
              {activeTab !== "completed" && !isQuickAddOpen && (
                <button
                  type="button"
                  onClick={() => setIsQuickAddOpen(true)}
                  className="mt-3 text-xs font-semibold text-neutral-900 underline underline-offset-4 dark:text-neutral-100"
                >
                  Buat tugas pertama
                </button>
              )}
            </div>
          ) : (
            filteredTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggleStatus={handleToggleStatus}
                onDelete={handleDeleteTask}
              />
            ))
          )}
        </section>
      </div>

      {/* Mobile-First Thumb-Reach Floating Action Button */}
      {!isQuickAddOpen && (
        <button
          type="button"
          onClick={() => {
            setIsQuickAddOpen(true);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          aria-label="Tambah tugas baru"
          className="fixed bottom-6 right-5 z-30 inline-flex h-14 items-center gap-2 rounded-full bg-neutral-900 px-5 text-sm font-semibold text-white shadow-lg shadow-neutral-900/20 transition active:scale-95 sm:hidden dark:bg-neutral-100 dark:text-neutral-900 dark:shadow-black/40"
        >
          <Plus className="h-5 w-5" />
          <span>Tambah</span>
        </button>
      )}
    </div>
  );
}
