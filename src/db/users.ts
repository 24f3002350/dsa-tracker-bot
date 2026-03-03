import type { Platform, User } from '../types';

export async function getUserByTelegramId(db: D1Database, telegramId: number): Promise<User | null> {
  return db.prepare('SELECT * FROM users WHERE telegram_id = ?').bind(telegramId).first<User>();
}

export async function getUserById(db: D1Database, id: number): Promise<User | null> {
  return db.prepare('SELECT * FROM users WHERE id = ?').bind(id).first<User>();
}

export async function upsertUser(
  db: D1Database,
  telegramId: number,
  displayName: string,
  platform: Platform,
  handle: string,
): Promise<User> {
  const column = `${platform}_handle`;
  await db
    .prepare(
      `INSERT INTO users (telegram_id, display_name, ${column})
       VALUES (?1, ?2, ?3)
       ON CONFLICT(telegram_id) DO UPDATE SET
         ${column} = ?3,
         display_name = ?2,
         updated_at = unixepoch()`,
    )
    .bind(telegramId, displayName, handle)
    .run();

  return (await getUserByTelegramId(db, telegramId))!;
}

export async function clearHandle(db: D1Database, telegramId: number, platform: Platform): Promise<void> {
  const column = `${platform}_handle`;
  await db
    .prepare(`UPDATE users SET ${column} = NULL, updated_at = unixepoch() WHERE telegram_id = ?`)
    .bind(telegramId)
    .run();
}

export async function getAllUsersForPlatform(db: D1Database, platform: Platform): Promise<User[]> {
  const column = `${platform}_handle`;
  const result = await db.prepare(`SELECT * FROM users WHERE ${column} IS NOT NULL`).all<User>();
  return result.results;
}

export function getHandle(user: User, platform: Platform): string | null {
  switch (platform) {
    case 'codeforces': return user.codeforces_handle;
    case 'leetcode': return user.leetcode_handle;
    case 'atcoder': return user.atcoder_handle;
  }
}
