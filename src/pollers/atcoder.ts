import type { PlatformSubmission } from '../types';

interface ACSubmission {
  id: number;
  epoch_second: number;
  problem_id: string;
  contest_id: string;
  result: string;
  language: string;
  point: number;
}

/**
 * Fetch accepted AtCoder submissions for a user newer than `since`.
 * Uses the AtCoder Problems API by kenkoooo.
 */
export async function pollAtCoder(handle: string, since: number): Promise<PlatformSubmission[]> {
  const url = `https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions?user=${encodeURIComponent(handle)}&from_second=${since + 1}`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`AtCoder API returned ${res.status}`);
  }

  const data = (await res.json()) as ACSubmission[];

  const submissions: PlatformSubmission[] = [];
  // Deduplicate by problem_id (keep first AC per problem)
  const seen = new Set<string>();

  for (const sub of data) {
    if (sub.result !== 'AC') continue;
    if (seen.has(sub.problem_id)) continue;
    seen.add(sub.problem_id);

    // Derive a human-friendly name from problem_id (e.g. "abc301_a" -> "ABC301 A")
    const name = sub.problem_id
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    submissions.push({
      problem_id: sub.problem_id,
      problem_name: name,
      difficulty: null,
      solved_at: sub.epoch_second,
      contest_id: sub.contest_id,
      tags: null,
      language: sub.language,
    });
  }

  return submissions;
}
