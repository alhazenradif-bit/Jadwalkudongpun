"use client";

import { useState, type FormEvent } from "react";
import { Bell, Calendar, Clock, Loader2, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface QuickAddSubmitPayload {
  title: string;
  notes?: string;
  dueDate?: string;
  startTime?: string;
  durationMinutes?: number;
  scheduleInCalendar: boolean;
}

interface QuickAddTaskProps {
  isOpen: boolean;
  onClose?: () => void;
  onSubmit: (payload: QuickAddSubmitPayload) => Promise<boolean>;
}

const DURATION_OPTIONS = [
  { label: "15m", value: 15 },
  { label: "30m", value: 30 },
  { label: "1j", value: 60 },
  { label: "2j", value: 120 },
];

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function QuickAddTask({ isOpen, onClose, onSubmit }: QuickAddTaskProps) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [dueDate, setDueDate] = useState(getTodayDateString);
  const [timeInput, setTimeInput] = useState("");
  const [durationMinutes, setDurationMinutes] = useState<number>(30);
  const [scheduleInCalendar, setScheduleInCalendar] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle || isSubmitting) return;

    setIsSubmitting(true);

    let startTimeIso: string | undefined;
    if (timeInput) {
      const datePart = dueDate || getTodayDateString();
      const localDate = new Date(`${datePart}T${timeInput}:00`);
      if (!Number.isNaN(localDate.getTime())) {
        startTimeIso = localDate.toISOString();
      }
    }

    const ok = await onSubmit({
      title: trimmedTitle,
      notes: notes.trim() || undefined,
      dueDate: dueDate || undefined,
      startTime: startTimeIso,
      durationMinutes: timeInput ? durationMinutes : undefined,
      scheduleInCalendar: Boolean(scheduleInCalendar && startTimeIso),
    });

    setIsSubmitting(false);

    if (ok) {
      setTitle("");
      setNotes("");
      setTimeInput("");
      setDurationMinutes(30);
      onClose?.();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm transition-all dark:border-neutral-800 dark:bg-neutral-900"
    >
      <div className="flex items-center justify-between gap-2 pb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          Tambah Tugas Cepat
        </span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="space-y-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Contoh: Belajar Matematika"
          required
          autoFocus
          className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm font-medium text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-400 focus:bg-white focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100 dark:focus:border-neutral-600 dark:focus:bg-neutral-900"
        />

        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Catatan tambahan (opsional)..."
          rows={2}
          className="w-full resize-none rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-800 placeholder:text-neutral-400 focus:border-neutral-400 focus:bg-white focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200 dark:focus:border-neutral-600 dark:focus:bg-neutral-900"
        />

        {/* Tanggal & Jam Mulai */}
        <div className="grid grid-cols-2 gap-2.5">
          <label className="flex flex-col gap-1 text-xs text-neutral-500 dark:text-neutral-400">
            <span className="inline-flex items-center gap-1 font-medium">
              <Calendar className="h-3.5 w-3.5" /> Tanggal
            </span>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="min-h-[40px] rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm text-neutral-800 focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs text-neutral-500 dark:text-neutral-400">
            <span className="inline-flex items-center gap-1 font-medium">
              <Clock className="h-3.5 w-3.5" /> Jam Mulai
            </span>
            <input
              type="time"
              value={timeInput}
              onChange={(e) => setTimeInput(e.target.value)}
              className="min-h-[40px] rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm text-neutral-800 focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200"
            />
          </label>
        </div>

        {/* Pilihan Durasi */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Durasi
          </span>
          <div className="flex items-center gap-1.5">
            {DURATION_OPTIONS.map((opt) => {
              const selected = durationMinutes === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDurationMinutes(opt.value)}
                  className={cn(
                    "min-h-[34px] rounded-lg px-3 text-xs font-medium transition",
                    selected
                      ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                      : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Toggle Notifikasi Google Calendar */}
        <div className="flex items-center justify-between gap-3 rounded-xl bg-neutral-50 px-3 py-2.5 dark:bg-neutral-950">
          <div className="flex items-center gap-2 text-xs">
            <Bell
              className={cn(
                "h-4 w-4 shrink-0",
                scheduleInCalendar && timeInput
                  ? "text-amber-500"
                  : "text-neutral-400"
              )}
            />
            <div>
              <p className="font-medium text-neutral-800 dark:text-neutral-200">
                Notifikasi Google Calendar
              </p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                {timeInput
                  ? "Pengingat popup 10 menit sebelum mulai"
                  : "Isi jam mulai untuk mengaktifkan pengingat"}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={scheduleInCalendar}
            onClick={() => setScheduleInCalendar((prev) => !prev)}
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors",
              scheduleInCalendar
                ? "bg-neutral-900 dark:bg-neutral-100"
                : "bg-neutral-300 dark:bg-neutral-700"
            )}
          >
            <span
              className={cn(
                "inline-block h-4 w-4 transform rounded-full bg-white transition-transform dark:bg-neutral-900",
                scheduleInCalendar ? "translate-x-6" : "translate-x-1"
              )}
            />
          </button>
        </div>

        <button
          type="submit"
          disabled={!title.trim() || isSubmitting}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Menyimpan...</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              <span>Tambah Tugas</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
