import type { Context } from 'grammy';
import type { Env } from '../../env';
import { getLeaderboard } from '../../db/submissions';
import { getWeekStartUnix } from '../../utils/time';
import { formatLeaderboardRow } from '../../utils/format';

export async function weeklyCommand(ctx: Context, env: Env): Promise<void> {
  const chatId = ctx.chat?.id;
  if (!chatId) return;

  const weekStart = getWeekStartUnix(330); // IST
  const rows = await getLeaderboard(env.DB, chatId, weekStart);

  if (rows.length === 0) {
    await ctx.reply('No data for this week yet.');
    return;
  }

  const totalSolves = rows.reduce((sum, r) => sum + r.solve_count, 0);
  const topSolver = rows[0];

  let text = `Weekly Summary:\n\n`;
  text += `Total solves this week: ${totalSolves}\n`;
  if (topSolver.solve_count > 0) {
    text += `Top solver: ${topSolver.display_name} (${topSolver.solve_count} solves)\n`;
  }
  text += `\nFull leaderboard:\n`;

  rows.forEach((r, i) => {
    const details = `(CF:${r.cf} LC:${r.lc} AC:${r.ac})`;
    text += formatLeaderboardRow(i + 1, r.display_name, r.solve_count, details) + '\n';
  });

  await ctx.reply(text);
}
