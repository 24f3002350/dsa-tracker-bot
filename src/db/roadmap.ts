import type { Platform } from '../types';

export interface Topic {
  id: number;
  name: string;
  display_name: string;
  category: 'basic' | 'advanced';
  sort_order: number;
  description: string | null;
}

export interface TopicProgress {
  id: number;
  name: string;
  display_name: string;
  category: string;
  sort_order: number;
  total_questions: number;
  solved_count: number;
}

export interface QuestionStatus {
  leetcode_slug: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  sort_order: number;
  solved: number; // 0 or 1
}

/** Get all topics ordered by sort_order. */
export async function getAllTopics(db: D1Database): Promise<Topic[]> {
  const result = await db.prepare('SELECT * FROM topics ORDER BY sort_order').all<Topic>();
  return result.results;
}

/** Get a topic by its slug name (case-insensitive). */
export async function getTopicByName(db: D1Database, name: string): Promise<Topic | null> {
  return db
    .prepare('SELECT * FROM topics WHERE LOWER(name) = LOWER(?)')
    .bind(name)
    .first<Topic>();
}

/** Get a topic by ID. */
export async function getTopicById(db: D1Database, id: number): Promise<Topic | null> {
  return db.prepare('SELECT * FROM topics WHERE id = ?').bind(id).first<Topic>();
}

/** Get all topics with solved counts for a specific user. */
export async function getTopicsWithProgress(db: D1Database, userId: number): Promise<TopicProgress[]> {
  const result = await db
    .prepare(
      `SELECT t.id, t.name, t.display_name, t.category, t.sort_order,
              COUNT(tq.id) as total_questions,
              COUNT(s.id) as solved_count
       FROM topics t
       LEFT JOIN topic_questions tq ON tq.topic_id = t.id
       LEFT JOIN submissions s ON s.problem_id = tq.leetcode_slug
         AND s.platform = 'leetcode' AND s.user_id = ?
       GROUP BY t.id
       ORDER BY t.sort_order`,
    )
    .bind(userId)
    .all<TopicProgress>();
  return result.results;
}

/** Get all questions for a topic with solved status for a user. */
export async function getTopicQuestions(
  db: D1Database,
  topicId: number,
  userId: number,
): Promise<QuestionStatus[]> {
  const result = await db
    .prepare(
      `SELECT tq.leetcode_slug, tq.title, tq.difficulty, tq.sort_order,
              CASE WHEN s.id IS NOT NULL THEN 1 ELSE 0 END as solved
       FROM topic_questions tq
       LEFT JOIN submissions s ON s.problem_id = tq.leetcode_slug
         AND s.platform = 'leetcode' AND s.user_id = ?
       WHERE tq.topic_id = ?
       ORDER BY tq.sort_order`,
    )
    .bind(userId, topicId)
    .all<QuestionStatus>();
  return result.results;
}

/** Set a user's current topic. */
export async function setUserTopic(db: D1Database, userId: number, topicId: number): Promise<void> {
  await db
    .prepare('UPDATE users SET current_topic_id = ?, updated_at = unixepoch() WHERE id = ?')
    .bind(topicId, userId)
    .run();
}

/** Get the difficulty of a LeetCode problem from the roadmap. Returns null if not in roadmap. */
export async function getRoadmapDifficulty(
  db: D1Database,
  leetcodeSlug: string,
): Promise<'easy' | 'medium' | 'hard' | null> {
  const row = await db
    .prepare('SELECT difficulty FROM topic_questions WHERE leetcode_slug = ?')
    .bind(leetcodeSlug)
    .first<{ difficulty: 'easy' | 'medium' | 'hard' }>();
  return row?.difficulty ?? null;
}
