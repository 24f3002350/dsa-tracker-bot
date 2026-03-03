import type { Context } from 'grammy';
import type { Env } from '../../env';
import { getUserByTelegramId } from '../../db/users';
import { getUserStats } from '../../db/submissions';
import { getWeekStartUnix, daysAgo } from '../../utils/time';

export async function statsCommand(ctx: Context, env: Env): Promise<void> {
  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  const user = await getUserByTelegramId(env.DB, telegramId);
  if (!user) {
    await ctx.reply('You are not registered. Use /register <platform> <handle> first.');
    return;
  }

  const weekStart = getWeekStartUnix(user.tz_offset);
  const monthStart = daysAgo(30);
  const stats = await getUserStats(env.DB, user.id, weekStart, monthStart);

  const handles = [
    user.codeforces_handle ? `CF: ${user.codeforces_handle}` : null,
    user.leetcode_handle ? `LC: ${user.leetcode_handle}` : null,
    user.atcoder_handle ? `AC: ${user.atcoder_handle}` : null,
  ]
    .filter(Boolean)
    .join(' | ');

  const text =
    `Stats for ${user.display_name}\n` +
    `${handles}\n\n` +
    `Total solves: ${stats.total}\n` +
    `  Codeforces: ${stats.cf}\n` +
    `  LeetCode: ${stats.lc}\n` +
    `  AtCoder: ${stats.ac}\n\n` +
    `This week: ${stats.this_week}\n` +
    `This month: ${stats.this_month}`;

  await ctx.reply(text);
}
