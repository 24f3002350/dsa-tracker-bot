import type { User } from '../types';

export async function ensureGroup(db: D1Database, chatId: number, name?: string): Promise<number> {
  await db
    .prepare(
      `INSERT INTO groups (telegram_chat_id, name)
       VALUES (?, ?)
       ON CONFLICT(telegram_chat_id) DO UPDATE SET name = COALESCE(excluded.name, groups.name)`,
    )
    .bind(chatId, name ?? null)
    .run();

  const row = await db
    .prepare('SELECT id FROM groups WHERE telegram_chat_id = ?')
    .bind(chatId)
    .first<{ id: number }>();
  return row!.id;
}

export async function addGroupMember(db: D1Database, groupId: number, userId: number): Promise<void> {
  await db
    .prepare(
      `INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)`,
    )
    .bind(groupId, userId)
    .run();
}

export async function getAllGroupChatIds(db: D1Database): Promise<number[]> {
  const result = await db
    .prepare('SELECT telegram_chat_id FROM groups')
    .all<{ telegram_chat_id: number }>();
  return result.results.map((r) => r.telegram_chat_id);
}

export async function getGroupMembers(db: D1Database, chatId: number): Promise<User[]> {
  const result = await db
    .prepare(
      `SELECT u.* FROM users u
       JOIN group_members gm ON gm.user_id = u.id
       JOIN groups g ON g.id = gm.group_id
       WHERE g.telegram_chat_id = ?`,
    )
    .bind(chatId)
    .all<User>();
  return result.results;
}
