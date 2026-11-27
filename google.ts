import { google } from "googleapis";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export class GoogleAuthError extends Error {
  status: number;

  constructor(message: string, status = 401) {
    super(message);
    this.name = "GoogleAuthError";
    this.status = status;
  }
}

/**
 * Menginisialisasi klien Google Tasks v1 dan Google Calendar v3
 * menggunakan OAuth2 access token.
 */
export function getGoogleClients(accessToken: string) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );

  oauth2Client.setCredentials({
    access_token: accessToken,
  });

  const tasks = google.tasks({ version: "v1", auth: oauth2Client });
  const calendar = google.calendar({ version: "v3", auth: oauth2Client });

  return { oauth2Client, tasks, calendar };
}

/**
 * Mengambil sesi NextAuth aktif di server, memvalidasi accessToken,
 * dan mengembalikan klien Google Tasks & Google Calendar siap pakai.
 */
export async function getAuthenticatedGoogleClients() {
  const session = await getServerSession(authOptions);

  if (!session || !session.accessToken) {
    throw new GoogleAuthError("Unauthorized: Silakan login terlebih dahulu.", 401);
  }

  if (session.error === "RefreshAccessTokenError") {
    throw new GoogleAuthError(
      "Sesi Google kedaluwarsa dan gagal diperbarui. Silakan login ulang.",
      401
    );
  }

  return {
    session,
    ...getGoogleClients(session.accessToken),
  };
}
