import type { PlatformSubmission } from '../types';

interface CFSubmission {
  id: number;
  creationTimeSeconds: number;
  problem: {
    contestId: number;
    index: string;
    name: string;
    rating?: number;
    tags?: string[];
  };
  verdict: string;
  programmingLanguage: string;
}

interface CFResponse {
  status: string;
  result: CFSubmission[];
}

/**
 * Fetch accepted Codeforces submissions for a user newer than `since`.
 * Uses the official Codeforces API (no auth required).
 */
export async function pollCodeforces(handle: string, since: number): Promise<PlatformSubmission[]> {
  const url = `https://codeforces.com/api/user.status?handle=${encodeURIComponent(handle)}&from=1&count=100`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`Codeforces API returned ${res.status}`);
  }

  const data = (await res.json()) as CFResponse;
  if (data.status !== 'OK') {
    throw new Error(`Codeforces API status: ${data.status}`);
  }

  const submissions: PlatformSubmission[] = [];

  for (const sub of data.result) {
    if (sub.verdict !== 'OK') continue;
    if (sub.creationTimeSeconds <= since) continue;

    submissions.push({
      problem_id: `${sub.problem.contestId}-${sub.problem.index}`,
      problem_name: sub.problem.name,
      difficulty: sub.problem.rating?.toString() ?? null,
      solved_at: sub.creationTimeSeconds,
      contest_id: sub.problem.contestId.toString(),
      tags: sub.problem.tags ?? null,
      language: sub.programmingLanguage,
    });
  }

  return submissions;
}
