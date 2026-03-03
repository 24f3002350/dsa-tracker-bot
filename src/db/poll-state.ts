import type { Platform, PollState } from '../types';

export async function getPollState(
  db: D1Database,
  userId: number,
  platform: Platform,
): Promise<PollState | null> {
  return db
    .prepare('SELECT * FROM poll_state WHERE user_id = ? AND platform = ?')
    .bind(userId, platform)
    .first<PollState>();
}

export async function upsertPollState(
  db: D1Database,
  userId: number,
  platform: Platform,
  lastPolledAt: number,
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO poll_state (user_id, platform, last_polled_at, updated_at)
       VALUES (?, ?, ?, unixepoch())
       ON CONFLICT(user_id, platform) DO UPDATE SET
         last_polled_at = excluded.last_polled_at,
         error_count = 0,
         last_error = NULL,
         updated_at = unixepoch()`,
    )
    .bind(userId, platform, lastPolledAt)
    .run();
}

export async function recordPollError(
  db: D1Database,
  userId: number,
  platform: Platform,
  error: string,
): Promise<number> {
  await db
    .prepare(
      `UPDATE poll_state SET
         error_count = error_count + 1,
         last_error = ?,
         updated_at = unixepoch()
       WHERE user_id = ? AND platform = ?`,
    )
    .bind(error, userId, platform)
    .run();

  const state = await getPollState(db, userId, platform);
  return state?.error_count ?? 1;
}
