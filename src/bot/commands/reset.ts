import type { Context } from 'grammy';
import type { Env } from '../../env';
import { getUserByTelegramId } from '../../db/users';
import { nowUnix } from '../../utils/time';

export async function resetCommand(ctx: Context, env: Env): Promise<void> {
  const args = (ctx.message?.text ?? '').split(/\s+/).slice(1);
  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  const user = await getUserByTelegramId(env.DB, telegramId);
  if (!user) {
    await ctx.reply('You are not registered. Nothing to reset.');
    return;
  }

  if (args[0]?.toLowerCase() !== 'confirm') {
    await ctx.reply(
      `This will delete ALL your recorded submissions and reset your scores to 0.\n\n` +
        `Your platform registrations will be kept.\n\n` +
        `Type /reset confirm to proceed.`,
    );
    return;
  }

  // Delete all submissions for this user
  await env.DB.prepare('DELETE FROM submissions WHERE user_id = ?').bind(user.id).run();

  // Reset poll_state to now (don't re-fetch old submissions)
  const now = nowUnix();
  await env.DB
    .prepare('UPDATE poll_state SET last_polled_at = ?, error_count = 0, last_error = NULL, updated_at = unixepoch() WHERE user_id = ?')
    .bind(now, user.id)
    .run();

  // Reset current topic
  await env.DB
    .prepare('UPDATE users SET current_topic_id = NULL, updated_at = unixepoch() WHERE id = ?')
    .bind(user.id)
    .run();

  await ctx.reply('All your submissions and scores have been reset to 0. Fresh start!');
}
