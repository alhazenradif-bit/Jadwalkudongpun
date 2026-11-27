import type { tasks_v1 } from "googleapis";
import type { PlannerTask, TaskStatus } from "@/types/task";

const META_PREFIX = "<!--PLANNER_META:";
const META_SUFFIX = "-->";
const META_REGEX = /\n?<!--PLANNER_META:([\s\S]*?)-->\s*$/;

export interface TaskPlannerMeta {
  startTime?: string;
  durationMinutes?: number;
  calendarEventId?: string | null;
}

/**
 * Memisahkan catatan pengguna dengan blok metadata JSON tersembunyi
 * yang disimpan di dalam field `notes` Google Tasks.
 */
export function parseTaskNotes(rawNotes?: string | null): {
  notes?: string;
  meta: TaskPlannerMeta;
} {
  if (!rawNotes) {
    return { notes: undefined, meta: {} };
  }

  const match = rawNotes.match(META_REGEX);
  if (!match) {
    const trimmed = rawNotes.trim();
    return { notes: trimmed || undefined, meta: {} };
  }

  const cleanNotes = rawNotes.replace(META_REGEX, "").trim();

  try {
    const parsed = JSON.parse(match[1]) as TaskPlannerMeta;
    return {
      notes: cleanNotes || undefined,
      meta: {
        startTime: typeof parsed.startTime === "string" ? parsed.startTime : undefined,
        durationMinutes:
          typeof parsed.durationMinutes === "number" ? parsed.durationMinutes : undefined,
        calendarEventId:
          typeof parsed.calendarEventId === "string" ? parsed.calendarEventId : undefined,
      },
    };
  } catch {
    return { notes: cleanNotes || undefined, meta: {} };
  }
}

/**
 * Menggabungkan catatan pengguna dengan metadata terstruktur
 * agar dapat disimpan kembali ke field `notes` Google Tasks.
 */
export function serializeTaskNotes(
  notes?: string,
  meta?: TaskPlannerMeta
): string | undefined {
  const cleanNotes = notes ? notes.replace(META_REGEX, "").trim() : "";

  const compactMeta: TaskPlannerMeta = {};
  if (meta?.startTime) compactMeta.startTime = meta.startTime;
  if (typeof meta?.durationMinutes === "number") {
    compactMeta.durationMinutes = meta.durationMinutes;
  }
  if (meta?.calendarEventId) compactMeta.calendarEventId = meta.calendarEventId;

  const hasMeta = Object.keys(compactMeta).length > 0;
  if (!cleanNotes && !hasMeta) {
    return undefined;
  }

  if (!hasMeta) {
    return cleanNotes;
  }

  const metaBlock = `${META_PREFIX}${JSON.stringify(compactMeta)}${META_SUFFIX}`;
  return cleanNotes ? `${cleanNotes}\n\n${metaBlock}` : metaBlock;
}

/**
 * Mengonversi format tanggal `YYYY-MM-DD` atau ISO string ke RFC 3339
 * sesuai kebutuhan field `due` pada Google Tasks API.
 */
export function toGoogleTaskDue(dueDate?: string | null): string | undefined {
  if (!dueDate) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    return `${dueDate}T00:00:00.000Z`;
  }
  const parsed = new Date(dueDate);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
}

/**
 * Memetakan object `tasks_v1.Schema$Task` dari Google Tasks API
 * menjadi tipe terpadu `PlannerTask`.
 */
export function mapGoogleTaskToPlannerTask(
  item: tasks_v1.Schema$Task,
  taskListId = "@default"
): PlannerTask {
  const { notes, meta } = parseTaskNotes(item.notes);
  const status: TaskStatus = item.status === "completed" ? "completed" : "needsAction";

  return {
    id: item.id ?? "",
    taskListId,
    title: item.title ?? "",
    notes,
    dueDate: item.due ? item.due.slice(0, 10) : undefined,
    startTime: meta.startTime,
    durationMinutes: meta.durationMinutes,
    status,
    calendarEventId: meta.calendarEventId ?? null,
    calendarId: meta.calendarEventId ? "primary" : undefined,
    completedAt: item.completed ?? undefined,
    updatedAt: item.updated ?? undefined,
    syncStatus: "synced",
  };
}
