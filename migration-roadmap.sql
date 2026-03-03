-- Migration: Add DSA Roadmap tables and point system

CREATE TABLE IF NOT EXISTS topics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,           -- slug: "arrays", "dp", "trees"
  display_name TEXT NOT NULL,          -- "Arrays & Hashing"
  category TEXT NOT NULL CHECK (category IN ('basic', 'advanced')),
  sort_order INTEGER NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS topic_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  topic_id INTEGER NOT NULL REFERENCES topics(id),
  leetcode_slug TEXT NOT NULL UNIQUE,  -- "two-sum"
  title TEXT NOT NULL,                 -- "Two Sum"
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  sort_order INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_topic_questions_topic ON topic_questions(topic_id);
CREATE INDEX IF NOT EXISTS idx_topic_questions_slug ON topic_questions(leetcode_slug);

-- Add current_topic_id to users (will error if already exists — that's OK, ignore it)
ALTER TABLE users ADD COLUMN current_topic_id INTEGER REFERENCES topics(id);
