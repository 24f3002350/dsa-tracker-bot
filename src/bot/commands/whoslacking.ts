import type { Context } from 'grammy';
import type { Env } from '../../env';
import { getGroupMembers } from '../../db/groups';
import { getSolverIdsSince } from '../../db/submissions';
import { getTodayStartUnix } from '../../utils/time';

export async function whoslackingCommand(ctx: Context, env: Env): Promise<void> {
  const chatId = ctx.chat?.id;
  if (!chatId) return;

  const members = await getGroupMembers(env.DB, chatId);
  if (members.length === 0) {
    await ctx.reply('No members registered in this group. Use /register to get started.');
    return;
  }

  const todayStart = getTodayStartUnix(330); // IST
  const memberIds = members.map((m) => m.id);
  const solverIds = await getSolverIdsSince(env.DB, memberIds, todayStart);

  const slackers = members.filter((m) => !solverIds.has(m.id));

  if (slackers.length === 0) {
    await ctx.reply('Everyone solved at least one problem today! Respect.');
    return;
  }

  const list = slackers.map((s) => `  - ${s.display_name}`).join('\n');
  await ctx.reply(`These people haven't solved anything today:\n\n${list}\n\nGet to work.`);
}
