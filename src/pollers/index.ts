import type { Env } from '../env';
import type { Platform, PlatformSubmission, User } from '../types';
import { getAllUsersForPlatform, getHandle } from '../db/users';
import { getPollState, upsertPollState, recordPollError } from '../db/poll-state';
import { insertSubmission } from '../db/submissions';
import { notifyNewSolve, notifyBatchSolves, sendMessage } from '../notifications/telegram';
import { pollCodeforces } from './codeforces';
import { pollLeetCode } from './leetcode';
import { pollAtCoder } from './atcoder';
import { sleep } from '../utils/rate-limit';
import { nowUnix } from '../utils/time';

const POLLERS: Record<Platform, (handle: string, since: number) => Promise<PlatformSubmission[]>> = {
  codeforces: pollCodeforces,
  leetcode: pollLeetCode,
  atcoder: pollAtCoder,
};

// Delay between requests per platform to respect rate limits
const RATE_DELAY_MS: Record<Platform, number> = {
  codeforces: 2100, // 1 req per 2 sec
  leetcode: 1500,
  atcoder: 1000,
};

/**
 * Poll a single platform for all registered users.
 * Detects new solves, inserts them, and sends notifications.
 */
// Fire-and-forget warmup ping to wake Render service before actual polling
const WARMUP_URLS: Partial<Record<Platform, string>> = {
  leetcode: 'https://alfa-leetcode-api.onrender.com/problems?limit=1',
};

export async function pollPlatform(env: Env, platform: Platform): Promise<void> {
  const users = await getAllUsersForPlatform(env.DB, platform);
  if (users.length === 0) return;

  // Send warmup ping early so the service starts booting
  const warmupUrl = WARMUP_URLS[platform];
  if (warmupUrl) {
    fetch(warmupUrl, { signal: AbortSignal.timeout(5000) }).catch(() => {});
  }

  const poller = POLLERS[platform];
  const delay = RATE_DELAY_MS[platform];

  // Collect all new solves for potential batch notification
  const allNewSolves: Array<{ user: User; platform: Platform; sub: PlatformSubmission }> = [];

  for (const user of users) {
    const handle = getHandle(user, platform);
    if (!handle) continue;

    const state = await getPollState(env.DB, user.id, platform);
    const since = state?.last_polled_at ?? 0;

    // Exponential backoff for consecutive errors
    if (state && state.error_count > 0) {
      const skipCycles = Math.min(2 ** state.error_count, 64);
      // Simple skip logic: skip if error_count > 0 and random chance
      // More robust: use a counter, but for simplicity we back off by checking error count
      if (state.error_count >= 5) {
        // After 5 failures, only retry every ~30 minutes (skip 2 out of 3 cycles)
        const minuteHash = Math.floor(Date.now() / 60000) % 3;
        if (minuteHash !== 0) continue;
      }
    }

    try {
      const submissions = await poller(handle, since);

      let maxTimestamp = since;
      for (const sub of submissions) {
        const isNew = await insertSubmission(env.DB, user.id, platform, sub);
        if (isNew) {
          allNewSolves.push({ user, platform, sub });
        }
        if (sub.solved_at > maxTimestamp) {
          maxTimestamp = sub.solved_at;
        }
      }

      // Advance poll cursor to max timestamp seen (or now if no submissions)
      await upsertPollState(env.DB, user.id, platform, Math.max(maxTimestamp, since));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`Poll error [${platform}/${handle}]: ${msg}`);
      const errCount = await recordPollError(env.DB, user.id, platform, msg);

      if (errCount === 5) {
        await sendMessage(
          env,
          env.GROUP_CHAT_ID,
          `Warning: Unable to reach ${platform} for user ${handle}. Will keep retrying.`,
        );
      }
    }

    // Rate limit between users
    if (users.indexOf(user) < users.length - 1) {
      await sleep(delay);
    }
  }

  // Send notifications
  if (allNewSolves.length > 5) {
    await notifyBatchSolves(env, allNewSolves);
  } else {
    for (const solve of allNewSolves) {
      await notifyNewSolve(env, solve.user, solve.platform, solve.sub);
      if (allNewSolves.indexOf(solve) < allNewSolves.length - 1) {
        await sleep(3100); // Stay under Telegram 20 msgs/min group limit
      }
    }
  }
}
