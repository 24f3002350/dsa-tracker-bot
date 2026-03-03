import type { Platform, PlatformSubmission } from '../types';

/**
 * Insert a submission. Returns true if it was actually new (not a duplicate).
 * Uses INSERT OR IGNORE + changes() for atomic deduplication.
 */
export async function insertSubmission(
  db: D1Database,
  userId: number,
  platform: Platform,
  sub: PlatformSubmission,
): Promise<boolean> {
  await db
    .prepare(
      `INSERT OR IGNORE INTO submissions
        (user_id, platform, problem_id, problem_name, difficulty, solved_at, contest_id, tags, language)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      userId,
      platform,
      sub.problem_id,
      sub.problem_name,
      sub.difficulty,
      sub.solved_at,
      sub.contest_id,
      sub.tags ? JSON.stringify(sub.tags) : null,
      sub.language,
    )
    .run();

  const changes = await db.prepare('SELECT changes() as c').first<{ c: number }>();
  return (changes?.c ?? 0) > 0;
}

export interface LeaderboardRow {
  display_name: string;
  points: number;
  solve_count: number;
  cf: number;
  lc: number;
  ac: number;
}

/**
 * Point system:
 *   Easy = 1pt, Medium = 2pt, Hard = 4pt
 *
 * LeetCode: difficulty from roadmap (topic_questions) or default 1pt.
 * Codeforces: rating ≤1200 = easy, 1201-1800 = medium, >1800 = hard.
 * AtCoder: default 1pt.
 */
export async function getLeaderboard(
  db: D1Database,
  chatId: number,
  since: number,
): Promise<LeaderboardRow[]> {
  const result = await db
    .prepare(
      `SELECT u.display_name,
              COALESCE(SUM(
                CASE
                  WHEN s.platform = 'leetcode' AND tq.difficulty = 'easy'   THEN 1
                  WHEN s.platform = 'leetcode' AND tq.difficulty = 'medium' THEN 2
                  WHEN s.platform = 'leetcode' AND tq.difficulty = 'hard'   THEN 4
                  WHEN s.platform = 'leetcode'                              THEN 1
                  WHEN s.platform = 'codeforces' AND CAST(s.difficulty AS INTEGER) <= 1200 THEN 1
                  WHEN s.platform = 'codeforces' AND CAST(s.difficulty AS INTEGER) <= 1800 THEN 2
                  WHEN s.platform = 'codeforces' AND CAST(s.difficulty AS INTEGER) >  1800 THEN 4
                  WHEN s.platform = 'codeforces'                             THEN 1
                  ELSE 1
                END
              ), 0) as points,
              COUNT(s.id) as solve_count,
              COUNT(CASE WHEN s.platform = 'codeforces' THEN 1 END) as cf,
              COUNT(CASE WHEN s.platform = 'leetcode' THEN 1 END) as lc,
              COUNT(CASE WHEN s.platform = 'atcoder' THEN 1 END) as ac
       FROM users u
       JOIN group_members gm ON gm.user_id = u.id
       JOIN groups g ON g.id = gm.group_id
       LEFT JOIN submissions s ON s.user_id = u.id AND s.solved_at >= ?
       LEFT JOIN topic_questions tq ON s.platform = 'leetcode' AND s.problem_id = tq.leetcode_slug
       WHERE g.telegram_chat_id = ?
       GROUP BY u.id
       ORDER BY points DESC`,
    )
    .bind(since, chatId)
    .all<LeaderboardRow>();
  return result.results;
}

export interface TodaySolve {
  display_name: string;
  problem_name: string;
  platform: Platform;
  problem_id: string;
  contest_id: string | null;
  difficulty: string | null;
}

export async function getTodaySolves(
  db: D1Database,
  chatId: number,
  todayStart: number,
): Promise<TodaySolve[]> {
  const result = await db
    .prepare(
      `SELECT u.display_name, s.problem_name, s.platform, s.problem_id, s.contest_id, s.difficulty
       FROM submissions s
       JOIN users u ON u.id = s.user_id
       JOIN group_members gm ON gm.user_id = u.id
       JOIN groups g ON g.id = gm.group_id
       WHERE g.telegram_chat_id = ? AND s.solved_at >= ?
       ORDER BY s.solved_at DESC`,
    )
    .bind(chatId, todayStart)
    .all<TodaySolve>();
  return result.results;
}

export interface UserStats {
  total: number;
  cf: number;
  lc: number;
  ac: number;
  this_week: number;
  this_month: number;
}

export async function getUserStats(db: D1Database, userId: number, weekStart: number, monthStart: number): Promise<UserStats> {
  const row = await db
    .prepare(
      `SELECT
         COUNT(*) as total,
         COUNT(CASE WHEN platform = 'codeforces' THEN 1 END) as cf,
         COUNT(CASE WHEN platform = 'leetcode' THEN 1 END) as lc,
         COUNT(CASE WHEN platform = 'atcoder' THEN 1 END) as ac,
         COUNT(CASE WHEN solved_at >= ? THEN 1 END) as this_week,
         COUNT(CASE WHEN solved_at >= ? THEN 1 END) as this_month
       FROM submissions WHERE user_id = ?`,
    )
    .bind(weekStart, monthStart, userId)
    .first<UserStats>();
  return row ?? { total: 0, cf: 0, lc: 0, ac: 0, this_week: 0, this_month: 0 };
}

/** Get distinct user IDs who solved at least one problem since the given timestamp. */
export async function getSolverIdsSince(db: D1Database, userIds: number[], since: number): Promise<Set<number>> {
  if (userIds.length === 0) return new Set();
  const placeholders = userIds.map(() => '?').join(',');
  const result = await db
    .prepare(
      `SELECT DISTINCT user_id FROM submissions
       WHERE solved_at >= ? AND user_id IN (${placeholders})`,
    )
    .bind(since, ...userIds)
    .all<{ user_id: number }>();
  return new Set(result.results.map((r) => r.user_id));
}

/** Get daily solve counts for streak calculation (last 60 days). */
export async function getDailySolveCounts(
  db: D1Database,
  userId: number,
  tzOffset: number,
  since: number,
): Promise<Map<string, number>> {
  const result = await db
    .prepare(
      `SELECT date(solved_at + ? * 60, 'unixepoch') as day, COUNT(*) as cnt
       FROM submissions
       WHERE user_id = ? AND solved_at >= ?
       GROUP BY day
       ORDER BY day DESC`,
    )
    .bind(tzOffset * 60, userId, since)
    .all<{ day: string; cnt: number }>();

  const map = new Map<string, number>();
  for (const row of result.results) {
    map.set(row.day, row.cnt);
  }
  return map;
}
