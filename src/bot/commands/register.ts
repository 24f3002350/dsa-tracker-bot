import type { Context } from 'grammy';
import type { Env } from '../../env';
import type { Platform } from '../../types';
import { PLATFORMS } from '../../types';
import { upsertUser, clearHandle } from '../../db/users';
import { upsertPollState } from '../../db/poll-state';
import { ensureGroup, addGroupMember } from '../../db/groups';
import { validateHandle } from '../../utils/validate';
import { daysAgo } from '../../utils/time';

export async function registerCommand(ctx: Context, env: Env): Promise<void> {
  const text = ctx.message?.text ?? '';
  const args = text.split(/\s+/).slice(1);

  if (args.length !== 2) {
    await ctx.reply('Usage: /register <platform> <handle>\nPlatforms: codeforces, leetcode, atcoder');
    return;
  }

  const [platformArg, handle] = args;
  const platform = platformArg.toLowerCase() as Platform;

  if (!PLATFORMS.includes(platform)) {
    await ctx.reply(`Invalid platform "${platformArg}". Use: codeforces, leetcode, or atcoder`);
    return;
  }

  const telegramId = ctx.from?.id;
  if (!telegramId) {
    await ctx.reply('Could not identify your Telegram account.');
    return;
  }

  await ctx.reply(`Validating handle "${handle}" on ${platform}...`);

  const valid = await validateHandle(platform, handle);
  if (!valid) {
    await ctx.reply(`Handle "${handle}" not found on ${platform}. Check spelling and try again.`);
    return;
  }

  const displayName = ctx.from?.first_name ?? 'Unknown';
  const user = await upsertUser(env.DB, telegramId, displayName, platform, handle);

  // Initialize poll state — start tracking from 24h ago to catch recent solves
  await upsertPollState(env.DB, user.id, platform, daysAgo(1));

  // Ensure group membership
  const chatId = ctx.chat?.id;
  if (chatId && chatId < 0) {
    // Negative chat ID = group chat
    const groupId = await ensureGroup(env.DB, chatId, ctx.chat?.title);
    await addGroupMember(env.DB, groupId, user.id);
  }

  await ctx.reply(`Registered *${handle}* on ${platform}. I'll start tracking your solves!`, {
    parse_mode: 'Markdown',
  });
}

export async function unregisterCommand(ctx: Context, env: Env): Promise<void> {
  const text = ctx.message?.text ?? '';
  const args = text.split(/\s+/).slice(1);

  if (args.length !== 1) {
    await ctx.reply('Usage: /unregister <platform>\nPlatforms: codeforces, leetcode, atcoder');
    return;
  }

  const platform = args[0].toLowerCase() as Platform;
  if (!PLATFORMS.includes(platform)) {
    await ctx.reply(`Invalid platform "${args[0]}". Use: codeforces, leetcode, or atcoder`);
    return;
  }

  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  await clearHandle(env.DB, telegramId, platform);
  await ctx.reply(`Unregistered from ${platform}. Your historical data is preserved.`);
}
