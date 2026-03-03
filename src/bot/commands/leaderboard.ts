import type { Context } from 'grammy';
import type { Env } from '../../env';
import { getLeaderboard } from '../../db/submissions';
import { getWeekStartUnix, nowUnix } from '../../utils/time';

export async function leaderboardCommand(ctx: Context, env: Env): Promise<void> {
  const chatId = ctx.chat?.id;
  if (!chatId) return;

  const args = (ctx.message?.text ?? '').split(/\s+/).slice(1);
  const period = args[0] ?? 'weekly';

  let since: number;
  let label: string;
  const now = nowUnix();

  switch (period) {
    case 'monthly':
      since = now - 30 * 86400;
      label = 'Monthly';
      break;
    case 'alltime':
      since = 0;
      label = 'All-Time';
      break;
    default:
      since = getWeekStartUnix(330); // IST
      label = 'Weekly';
      break;
  }

  const rows = await getLeaderboard(env.DB, chatId, since);

  if (rows.length === 0) {
    await ctx.reply('No data yet. Register with /register and start solving!');
    return;
  }

  let board = `Leaderboard (${label}):\n\n`;
  rows.forEach((r, i) => {
    const rank = `${i + 1}.`;
    board += `${rank} ${r.display_name} — ${r.points} pts | ${r.solve_count} solves (CF:${r.cf} LC:${r.lc} AC:${r.ac})\n`;
  });

  board += '\nScoring: Easy=1pt  Medium=2pt  Hard=4pt';

  await ctx.reply(board);
}
