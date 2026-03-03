import { Bot, webhookCallback } from 'grammy';
import type { UserFromGetMe } from 'grammy/types';
import type { Env } from '../env';
import { registerCommand, unregisterCommand } from './commands/register';
import { leaderboardCommand } from './commands/leaderboard';
import { statsCommand } from './commands/stats';
import { todayCommand } from './commands/today';
import { whoslackingCommand } from './commands/whoslacking';
import { streakCommand } from './commands/streak';
import { weeklyCommand } from './commands/weekly';
import { resetCommand } from './commands/reset';
import { roadmapCommand, topicCommand, settopicCommand, mytopicCommand } from './commands/roadmap';
import { helpCommand, startCommand } from './commands/help';

/**
 * Fetch bot info from Telegram API (getMe).
 * This should be called ONCE and the result cached as BOT_INFO env var.
 * In the meantime, we call it per request as a fallback.
 */
async function fetchBotInfo(token: string): Promise<UserFromGetMe> {
  const res = await fetch(`https://api.telegram.org/bot${token}/getMe`);
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`getMe failed (${res.status}): ${body}`);
  }
  const data = (await res.json()) as { ok: boolean; result: UserFromGetMe };
  if (!data.ok) {
    throw new Error(`getMe returned ok=false`);
  }
  return data.result;
}

function createBot(env: Env, botInfo: UserFromGetMe): Bot {
  const bot = new Bot(env.BOT_TOKEN, { botInfo });

  bot.command('start', (ctx) => startCommand(ctx));
  bot.command('help', (ctx) => helpCommand(ctx));
  bot.command('register', (ctx) => registerCommand(ctx, env));
  bot.command('unregister', (ctx) => unregisterCommand(ctx, env));
  bot.command('leaderboard', (ctx) => leaderboardCommand(ctx, env));
  bot.command('stats', (ctx) => statsCommand(ctx, env));
  bot.command('today', (ctx) => todayCommand(ctx, env));
  bot.command('whoslacking', (ctx) => whoslackingCommand(ctx, env));
  bot.command('streak', (ctx) => streakCommand(ctx, env));
  bot.command('weekly', (ctx) => weeklyCommand(ctx, env));
  bot.command('reset', (ctx) => resetCommand(ctx, env));
  bot.command('roadmap', (ctx) => roadmapCommand(ctx, env));
  bot.command('topic', (ctx) => topicCommand(ctx, env));
  bot.command('settopic', (ctx) => settopicCommand(ctx, env));
  bot.command('mytopic', (ctx) => mytopicCommand(ctx, env));

  return bot;
}

export async function handleBotWebhook(request: Request, env: Env): Promise<Response> {
  try {
    // Use cached BOT_INFO if available, otherwise fetch from Telegram
    let botInfo: UserFromGetMe;
    if (env.BOT_INFO) {
      botInfo = JSON.parse(env.BOT_INFO) as UserFromGetMe;
    } else {
      botInfo = await fetchBotInfo(env.BOT_TOKEN);
    }

    const bot = createBot(env, botInfo);
    const handler = webhookCallback(bot, 'cloudflare-mod');
    return handler(request);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Bot webhook error:', msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export { fetchBotInfo };
