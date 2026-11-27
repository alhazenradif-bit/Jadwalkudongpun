"use client";

import { useState } from "react";
import { Bell, Check, Clock, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PlannerTask } from "@/types/task";

interface TaskItemProps {
  task: PlannerTask;
  onToggleStatus: (task: PlannerTask) => void;
  onDelete: (taskId: string) => void;
}

function formatTimeBadge(startTime?: string, durationMinutes?: number): string | null {
  if (!startTime) return null;
  const date = new Date(startTime);
  if (Number.isNaN(date.getTime())) return null;

  const timeText = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);

  if (!durationMinutes) return timeText;

  const durationText =
    durationMinutes >= 60 && durationMinutes % 60 === 0
      ? `${durationMinutes / 60}j`
      : `${durationMinutes}m`;

  return `${timeText} · ${durationText}`;
}

function formatDueDateBadge(dueDate?: string): string | null {
  if (!dueDate) return null;
  const parsed = new Date(`${dueDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dueDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
  }).format(parsed);
}

export function TaskItem({ task, onToggleStatus, onDelete }: TaskItemProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isCompleted = task.status === "completed";
  const timeBadge = formatTimeBadge(task.startTime, task.durationMinutes);
  const dueBadge = formatDueDateBadge(task.dueDate);

  return (
    <div
      className={cn(
        "group flex items-start gap-3 rounded-2xl border border-neutral-200/80 bg-white p-3.5 transition-all duration-200 dark:border-neutral-800/80 dark:bg-neutral-900",
        isCompleted && "opacity-65"
      )}
    >
      {/* Optimistic Checkbox */}
      <button
        type="button"
        role="checkbox"
        aria-checked={isCompleted}
        aria-label={isCompleted ? `Batal selesaikan ${task.title}` : `Selesaikan ${task.title}`}
        onClick={() => onToggleStatus(task)}
        className={cn(
          "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200",
          isCompleted
            ? "scale-95 border-emerald-500 bg-emerald-500 text-white"
            : "border-neutral-300 bg-transparent hover:border-neutral-500 dark:border-neutral-600 dark:hover:border-neutral-400"
        )}
      >
        <Check
          className={cn(
            "h-3.5 w-3.5 stroke-[3] transition-transform duration-200",
            isCompleted ? "scale-100" : "scale-0"
          )}
        />
      </button>

      {/* Task Content */}
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <p
            className={cn(
              "text-sm font-medium leading-snug transition-all duration-200",
              isCompleted
                ? "text-neutral-400 line-through dark:text-neutral-500"
                : "text-neutral-900 dark:text-neutral-100"
            )}
          >
            {task.title}
          </p>
        </div>

        {task.notes && (
          <p
            className={cn(
              "line-clamp-2 text-xs leading-relaxed transition-colors duration-200",
              isCompleted
                ? "text-neutral-400 dark:text-neutral-600"
                : "text-neutral-500 dark:text-neutral-400"
            )}
          >
            {task.notes}
          </p>
        )}

        {(timeBadge || dueBadge || task.calendarEventId) && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {timeBadge && (
              <span className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                <Clock className="h-3 w-3" />
                {timeBadge}
              </span>
            )}

            {dueBadge && (
              <span className="inline-flex items-center rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400">
                {dueBadge}
              </span>
            )}

            {task.calendarEventId && (
              <span
                title="Terhubung dengan pengingat Google Calendar"
                className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-950/50 dark:text-amber-400"
              >
                <Bell className="h-3 w-3" />
                <span>Calendar</span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Delete with lightweight inline confirmation */}
      <div className="shrink-0">
        {confirmDelete ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setConfirmDelete(false);
                onDelete(task.id);
              }}
              className="min-h-[32px] rounded-lg bg-red-600 px-2.5 text-xs font-medium text-white transition hover:bg-red-700"
            >
              Hapus
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="min-h-[32px] rounded-lg bg-neutral-100 px-2 text-xs font-medium text-neutral-600 transition hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300"
            >
              Batal
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            aria-label={`Hapus ${task.title}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 opacity-100 transition hover:bg-red-50 hover:text-red-600 sm:opacity-0 sm:group-hover:opacity-100 dark:hover:bg-red-950/40 dark:hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
