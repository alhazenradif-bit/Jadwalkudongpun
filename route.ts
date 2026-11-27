import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedGoogleClients, GoogleAuthError } from "@/lib/google";
import {
  mapGoogleTaskToPlannerTask,
  serializeTaskNotes,
  toGoogleTaskDue,
} from "@/lib/task-metadata";
import type { CreateTaskInput } from "@/types/task";

interface CreateTaskRequestBody extends CreateTaskInput {
  /** Aktifkan untuk membuat event + reminder popup 10 menit di Google Calendar */
  scheduleInCalendar?: boolean;
}

const DEFAULT_TASK_LIST = "@default";
const DEFAULT_DURATION_MINUTES = 30;

function handleApiError(error: unknown, fallbackMessage: string) {
  if (error instanceof GoogleAuthError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error(fallbackMessage, error);
  return NextResponse.json({ error: fallbackMessage }, { status: 500 });
}

export async function GET() {
  try {
    const { tasks } = await getAuthenticatedGoogleClients();

    const response = await tasks.tasks.list({
      tasklist: DEFAULT_TASK_LIST,
      showCompleted: true,
      showHidden: true,
      maxResults: 100,
    });

    const items = response.data.items ?? [];
    const mappedTasks = items
      .filter((item) => Boolean(item.id))
      .map((item) => mapGoogleTaskToPlannerTask(item, DEFAULT_TASK_LIST));

    return NextResponse.json({ tasks: mappedTasks });
  } catch (error) {
    return handleApiError(error, "Gagal mengambil daftar tugas dari Google Tasks.");
  }
}

export async function POST(request: NextRequest) {
  try {
    const { tasks, calendar } = await getAuthenticatedGoogleClients();
    const body = (await request.json()) as CreateTaskRequestBody;

    const title = body.title?.trim();
    if (!title) {
      return NextResponse.json(
        { error: "Judul tugas (title) wajib diisi." },
        { status: 400 }
      );
    }

    const durationMinutes =
      typeof body.durationMinutes === "number" && body.durationMinutes > 0
        ? body.durationMinutes
        : DEFAULT_DURATION_MINUTES;

    const shouldScheduleInCalendar = Boolean(body.scheduleInCalendar && body.startTime);
    let calendarEventId: string | undefined;

    if (shouldScheduleInCalendar && body.startTime) {
      const startDate = new Date(body.startTime);
      if (Number.isNaN(startDate.getTime())) {
        return NextResponse.json(
          { error: "Format startTime tidak valid (gunakan ISO 8601)." },
          { status: 400 }
        );
      }

      const endDate = new Date(startDate.getTime() + durationMinutes * 60_000);

      const eventResponse = await calendar.events.insert({
        calendarId: body.calendarId ?? "primary",
        requestBody: {
          summary: title,
          description: body.notes?.trim() || undefined,
          start: {
            dateTime: startDate.toISOString(),
          },
          end: {
            dateTime: endDate.toISOString(),
          },
          reminders: {
            useDefault: false,
            overrides: [{ method: "popup", minutes: 10 }],
          },
        },
      });

      calendarEventId = eventResponse.data.id ?? undefined;
    }

    const serializedNotes = serializeTaskNotes(body.notes, {
      startTime: body.startTime,
      durationMinutes: body.startTime ? durationMinutes : body.durationMinutes,
      calendarEventId,
    });

    try {
      const taskResponse = await tasks.tasks.insert({
        tasklist: body.taskListId ?? DEFAULT_TASK_LIST,
        requestBody: {
          title,
          notes: serializedNotes,
          due: toGoogleTaskDue(body.dueDate),
          status: "needsAction",
        },
      });

      const createdTask = mapGoogleTaskToPlannerTask(
        taskResponse.data,
        body.taskListId ?? DEFAULT_TASK_LIST
      );

      return NextResponse.json({ task: createdTask }, { status: 201 });
    } catch (taskError) {
      // Rollback event kalender jika pembuatan tugas di Google Tasks gagal
      if (calendarEventId) {
        await calendar.events
          .delete({
            calendarId: body.calendarId ?? "primary",
            eventId: calendarEventId,
          })
          .catch((rollbackError) => {
            console.error("Gagal rollback event Google Calendar:", rollbackError);
          });
      }
      throw taskError;
    }
  } catch (error) {
    return handleApiError(error, "Gagal membuat tugas baru.");
  }
}
