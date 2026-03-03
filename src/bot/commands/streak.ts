import type { Context } from 'grammy';
import type { Env } from '../../env';
import { getUserByTelegramId } from '../../db/users';
import { getDailySolveCounts } from '../../db/submissions';
import { daysAgo } from '../../utils/time';

export async function streakCommand(ctx: Context, env: Env): Promise<void> {
  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  const user = await getUserByTelegramId(env.DB, telegramId);
  if (!user) {
    await ctx.reply('You are not registered. Use /register <platform> <handle> first.');
    return;
  }

  const since = daysAgo(90);
  const dailyCounts = await getDailySolveCounts(env.DB, user.id, user.tz_offset, since);

  // Calculate current streak and longest streak
  let currentStreak = 0;
  let longestStreak = 0;
  let streak = 0;

  // Walk backwards from today
  const today = new Date(Date.now() + user.tz_offset * 60_000);
  const todayStr = today.toISOString().split('T')[0];

  for (let i = 0; i < 90; i++) {
    const d = new Date(Date.now() + user.tz_offset * 60_000 - i * 86_400_000);
    const dateStr = d.toISOString().split('T')[0];
    const count = dailyCounts.get(dateStr) ?? 0;

    if (count > 0) {
      streak++;
      if (i === 0 || (i > 0 && streak > 0)) {
        // Still part of the run from today
      }
    } else {
      if (i === 0) {
        // Today has no solves — current streak might still be alive if we count yesterday
        // Don't break yet, just note it
        currentStreak = 0;
      }
      if (streak > longestStreak) longestStreak = streak;
      if (currentStreak === 0 && i > 0 && streak > 0 && currentStreak === 0) {
        // This was the current streak (days before today's gap)
      }
      streak = 0;
    }
  }
  if (streak > longestStreak) longestStreak = streak;

  // Recalculate current streak properly
  currentStreak = 0;
  for (let i = 0; i < 90; i++) {
    const d = new Date(Date.now() + user.tz_offset * 60_000 - i * 86_400_000);
    const dateStr = d.toISOString().split('T')[0];
    const count = dailyCounts.get(dateStr) ?? 0;

    if (count > 0) {
      currentStreak++;
    } else if (i === 0) {
      // Today has no solves yet — check from yesterday
      continue;
    } else {
      break;
    }
  }

  await ctx.reply(
    `Streak for ${user.display_name}:\n\n` +
      `Current streak: ${currentStreak} day${currentStreak !== 1 ? 's' : ''}\n` +
      `Longest streak (90d): ${longestStreak} day${longestStreak !== 1 ? 's' : ''}`,
  );
}
