CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id INTEGER NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  codeforces_handle TEXT,
  leetcode_handle TEXT,
  atcoder_handle TEXT,
  tz_offset INTEGER NOT NULL DEFAULT 330,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  platform TEXT NOT NULL CHECK (platform IN ('codeforces', 'leetcode', 'atcoder')),
  problem_id TEXT NOT NULL,
  problem_name TEXT NOT NULL,
  difficulty TEXT,
  solved_at INTEGER NOT NULL,
  contest_id TEXT,
  tags TEXT,
  language TEXT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  UNIQUE(user_id, platform, problem_id)
);

CREATE TABLE IF NOT EXISTS poll_state (
  user_id INTEGER NOT NULL REFERENCES users(id),
  platform TEXT NOT NULL CHECK (platform IN ('codeforces', 'leetcode', 'atcoder')),
  last_polled_at INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  error_count INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (user_id, platform)
);

CREATE TABLE IF NOT EXISTS groups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_chat_id INTEGER NOT NULL UNIQUE,
  name TEXT,
  daily_summary_hour INTEGER NOT NULL DEFAULT 21,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS group_members (
  group_id INTEGER NOT NULL REFERENCES groups(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  joined_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (group_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_submissions_user_solved ON submissions(user_id, solved_at);
CREATE INDEX IF NOT EXISTS idx_submissions_platform_solved ON submissions(platform, solved_at);
CREATE INDEX IF NOT EXISTS idx_submissions_solved_at ON submissions(solved_at);
CREATE INDEX IF NOT EXISTS idx_poll_state_platform ON poll_state(platform);
