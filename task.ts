/**
 * Status tugas mengikuti spesifikasi Google Tasks API.
 * - `needsAction`: Tugas belum selesai.
 * - `completed`: Tugas sudah selesai.
 */
export type TaskStatus = "needsAction" | "completed";

/**
 * Status sinkronisasi antara aplikasi, Google Tasks, dan Google Calendar.
 */
export type SyncStatus = "synced" | "pending" | "error";

/**
 * Representasi terpadu dari sebuah tugas harian yang menggabungkan
 * data dari Google Tasks (task metadata & completion) dan
 * Google Calendar (time-blocking / penjadwalan di kalender).
 */
export interface PlannerTask {
  /** ID unik tugas dari Google Tasks (`tasks#task.id`) */
  id: string;

  /** ID task list tempat tugas ini berada (default: `@default`) */
  taskListId: string;

  /** Judul tugas */
  title: string;

  /** Catatan atau deskripsi detail tugas (opsional) */
  notes?: string;

  /**
   * Tanggal jatuh tempo tugas dalam format ISO 8601 date (`YYYY-MM-DD`)
   * atau RFC 3339 timestamp dari Google Tasks.
   */
  dueDate?: string;

  /**
   * Waktu mulai tugas untuk time-blocking di Google Calendar
   * dalam format ISO 8601 / RFC 3339 (contoh: `2026-11-27T09:00:00+07:00`).
   * Jika undefined, tugas belum dijadwalkan ke slot waktu tertentu.
   */
  startTime?: string;

  /**
   * Durasi pengerjaan tugas dalam satuan menit (digunakan untuk
   * menghitung `end` saat membuat/memperbarui event di Google Calendar).
   */
  durationMinutes?: number;

  /** Status penyelesaian tugas */
  status: TaskStatus;

  /**
   * ID event terkait di Google Calendar (`calendar#event.id`).
   * Bernilai `undefined` atau `null` jika tugas belum di-time-block ke kalender.
   */
  calendarEventId?: string | null;

  /** ID kalender Google tempat event disimpan (default: `primary`) */
  calendarId?: string;

  /** Waktu tugas ditandai selesai (RFC 3339 timestamp) */
  completedAt?: string;

  /** Waktu pembaruan terakhir (RFC 3339 timestamp) */
  updatedAt?: string;

  /** Status sinkronisasi lokal/API untuk kebutuhan UI state */
  syncStatus?: SyncStatus;
}

/**
 * Payload untuk membuat tugas baru (opsional sekaligus menjadwalkan ke Google Calendar).
 */
export interface CreateTaskInput {
  title: string;
  notes?: string;
  dueDate?: string;
  startTime?: string;
  durationMinutes?: number;
  taskListId?: string;
  calendarId?: string;
}

/**
 * Payload untuk memperbarui tugas atau memindahkan jadwal time-block.
 */
export interface UpdateTaskInput {
  id: string;
  taskListId?: string;
  title?: string;
  notes?: string;
  dueDate?: string | null;
  startTime?: string | null;
  durationMinutes?: number | null;
  status?: TaskStatus;
  calendarEventId?: string | null;
  calendarId?: string;
}
