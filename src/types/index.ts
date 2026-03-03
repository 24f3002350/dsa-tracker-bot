export type Platform = 'codeforces' | 'leetcode' | 'atcoder';

export const PLATFORMS: Platform[] = ['codeforces', 'leetcode', 'atcoder'];

export interface User {
  id: number;
  telegram_id: number;
  display_name: string;
  codeforces_handle: string | null;
  leetcode_handle: string | null;
  atcoder_handle: string | null;
  tz_offset: number;
  current_topic_id: number | null;
  created_at: number;
  updated_at: number;
}

export interface Submission {
  id: number;
  user_id: number;
  platform: Platform;
  problem_id: string;
  problem_name: string;
  difficulty: string | null;
  solved_at: number;
  contest_id: string | null;
  tags: string | null;
  language: string | null;
  created_at: number;
}

export interface PollState {
  user_id: number;
  platform: Platform;
  last_polled_at: number;
  last_error: string | null;
  error_count: number;
  updated_at: number;
}

export interface Group {
  id: number;
  telegram_chat_id: number;
  name: string | null;
  daily_summary_hour: number;
  created_at: number;
}

/** Normalized submission from any platform poller */
export interface PlatformSubmission {
  problem_id: string;
  problem_name: string;
  difficulty: string | null;
  solved_at: number;
  contest_id: string | null;
  tags: string[] | null;
  language: string | null;
}
