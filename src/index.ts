import type { Env } from './env';
import { handleBotWebhook, fetchBotInfo } from './bot';
import { pollPlatform } from './pollers';
import { sendWeeklySummary } from './notifications/telegram';
import type { Platform } from './types';

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // ── Telegram webhook endpoint (secured by secret path) ──
    if (request.method === 'POST' && url.pathname === `/webhook/${env.WEBHOOK_SECRET}`) {
      return handleBotWebhook(request, env);
    }

    // ── Setup endpoint: verifies token & returns bot info ──
    // Visit this once after deploying to check everything works.
    // GET /setup/<WEBHOOK_SECRET>
    if (request.method === 'GET' && url.pathname === `/setup/${env.WEBHOOK_SECRET}`) {
      return handleSetup(env);
    }

    // ── Health check ──
    if (url.pathname === '/health') {
      return new Response('OK', { status: 200 });
    }

    return new Response('Not found', { status: 404 });
  },

  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    const triggerTime = new Date(controller.scheduledTime);
    const day = triggerTime.getUTCDay();      // 0 = Sunday
    const hour = triggerTime.getUTCHours();    // 15 = 3 PM UTC = 9 PM IST
    const minute = triggerTime.getUTCMinutes(); // 30

    // ── Weekly summary: Sunday 3:30 PM UTC (9 PM IST) ──
    if (day === 0 && hour === 15 && minute === 30) {
      console.log('Cron fired: sending weekly summary');
      ctx.waitUntil(sendWeeklySummary(env));
      return;
    }

    // ── Regular polling: every 5 minutes, all platforms ──
    console.log(`Cron fired: polling all platforms at :${minute.toString().padStart(2, '0')}`);
    ctx.waitUntil(
      (async () => {
        await pollPlatform(env, 'codeforces');
        await pollPlatform(env, 'leetcode');
        await pollPlatform(env, 'atcoder');
      })(),
    );
  },
};

/**
 * Setup / debug endpoint. Tests the bot token and returns bot info.
 * Also gives you the JSON to paste into BOT_INFO for faster webhook handling.
 */
async function handleSetup(env: Env): Promise<Response> {
  const checks: Record<string, unknown> = {};

  // Check 1: BOT_TOKEN is set
  checks.bot_token_set = !!env.BOT_TOKEN;
  checks.bot_token_length = env.BOT_TOKEN?.length ?? 0;

  // Check 2: GROUP_CHAT_ID is set
  checks.group_chat_id_set = !!env.GROUP_CHAT_ID;
  checks.group_chat_id = env.GROUP_CHAT_ID ?? 'NOT SET';

  // Check 3: Call getMe to verify token
  if (env.BOT_TOKEN) {
    try {
      const botInfo = await fetchBotInfo(env.BOT_TOKEN);
      checks.bot_info = botInfo;
      checks.getme_ok = true;

      // Give the user the command to cache bot info as a secret
      checks.next_step =
        'Token works! To speed up webhook handling, run:\n' +
        `npx wrangler secret put BOT_INFO\n` +
        `Then paste this JSON:\n` +
        JSON.stringify(botInfo);
    } catch (err) {
      checks.getme_ok = false;
      checks.getme_error = err instanceof Error ? err.message : String(err);
      checks.fix =
        'Your BOT_TOKEN is invalid or not set correctly. Run:\n' +
        'npx wrangler secret put BOT_TOKEN\n' +
        'and paste your token from @BotFather (e.g. 7123456789:AAHxxxxx...)';
    }
  } else {
    checks.fix =
      'BOT_TOKEN is not set. Run:\n' +
      'npx wrangler secret put BOT_TOKEN\n' +
      'and paste your bot token from @BotFather.';
  }

  // Check 4: D1 database
  try {
    const result = await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
    checks.tables = result.results.map((r: any) => r.name);
    checks.db_ok = true;
  } catch (err) {
    checks.db_ok = false;
    checks.db_error = err instanceof Error ? err.message : String(err);
  }

  return new Response(JSON.stringify(checks, null, 2), {
    headers: { 'Content-Type': 'application/json' },
  });
}
