import type { PlatformSubmission } from '../types';

interface LCSubmission {
  title: string;
  titleSlug: string;
  timestamp: string;
  statusDisplay: string;
  lang: string;
}

interface LCResponse {
  count: number;
  submission: LCSubmission[];
}

const LC_API_BASE = 'https://alfa-leetcode-api.onrender.com';
const MAX_RETRIES = 3;
const INITIAL_RETRY_DELAY_MS = 5_000; // 5 seconds — enough for Render cold start
const FETCH_TIMEOUT_MS = 30_000; // 30 seconds per attempt

async function fetchWithRetry(url: string): Promise<Response> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
      if (res.ok) return res;

      // 5xx = server waking up, worth retrying. 4xx = don't retry.
      if (res.status < 500) {
        throw new Error(`LeetCode API returned ${res.status}`);
      }
      lastError = new Error(`LeetCode API returned ${res.status}`);
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      // AbortError / timeout or network failure — worth retrying
    }

    if (attempt < MAX_RETRIES - 1) {
      const delay = INITIAL_RETRY_DELAY_MS * (attempt + 1);
      await new Promise((r) => setTimeout(r, delay));
    }
  }

  throw lastError ?? new Error('LeetCode API unreachable');
}

/**
 * Fetch accepted LeetCode submissions for a user newer than `since`.
 * Uses the alfa-leetcode-api third-party REST wrapper with retry logic
 * to handle Render free-tier cold starts.
 */
export async function pollLeetCode(handle: string, since: number): Promise<PlatformSubmission[]> {
  const url = `${LC_API_BASE}/${encodeURIComponent(handle)}/acSubmission?limit=50`;
  const res = await fetchWithRetry(url);

  const data = (await res.json()) as LCResponse;
  if (!data.submission) {
    return [];
  }

  const submissions: PlatformSubmission[] = [];

  for (const sub of data.submission) {
    const ts = parseInt(sub.timestamp, 10);
    if (isNaN(ts) || ts <= since) continue;

    submissions.push({
      problem_id: sub.titleSlug,
      problem_name: sub.title,
      difficulty: null, // Not available from acSubmission endpoint
      solved_at: ts,
      contest_id: null,
      tags: null,
      language: sub.lang,
    });
  }

  return submissions;
}
