import type { Context } from 'grammy';
import type { Env } from '../../env';
import { getTodaySolves } from '../../db/submissions';
import { getTodayStartUnix } from '../../utils/time';
import { platformTag, problemUrl } from '../../utils/format';

export async function todayCommand(ctx: Context, env: Env): Promise<void> {
  const chatId = ctx.chat?.id;
  if (!chatId) return;

  const todayStart = getTodayStartUnix(330); // IST
  const solves = await getTodaySolves(env.DB, chatId, todayStart);

  if (solves.length === 0) {
    await ctx.reply('No problems solved today yet. Time to get started!');
    return;
  }

  const lines = solves.map((s) => {
    const diff = s.difficulty ? ` [${s.difficulty}]` : '';
    const link = problemUrl(s.platform, s.problem_id, s.contest_id);
    return `  ${platformTag(s.platform)} ${s.display_name}: ${s.problem_name}${diff}`;
  });

  await ctx.reply(`Today's solves (${solves.length}):\n\n${lines.join('\n')}`);
}
