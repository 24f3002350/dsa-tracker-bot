import type { Context } from 'grammy';

export async function helpCommand(ctx: Context): Promise<void> {
  const text =
    `DSA Tracker Bot — Commands:\n\n` +
    `SETUP:\n` +
    `/register <platform> <handle> — Link account\n` +
    `  Platforms: codeforces, leetcode, atcoder\n` +
    `/unregister <platform> — Unlink account\n` +
    `/reset confirm — Reset all your scores\n\n` +
    `SCOREBOARD:\n` +
    `/leaderboard [weekly|monthly|alltime] — Point rankings\n` +
    `/stats — Your personal stats\n` +
    `/today — Who solved what today\n` +
    `/weekly — Weekly group summary\n` +
    `/streak — Your solving streak\n` +
    `/whoslacking — Who hasn't solved today\n\n` +
    `DSA ROADMAP:\n` +
    `/roadmap — All topics with your progress\n` +
    `/topic <name> — Questions for a topic\n` +
    `/settopic <name> — Set your current topic\n` +
    `/mytopic — Your current topic progress\n\n` +
    `Scoring: Easy=1pt  Medium=2pt  Hard=4pt`;

  await ctx.reply(text);
}

export async function startCommand(ctx: Context): Promise<void> {
  const text =
    `Welcome to DSA Tracker Bot!\n\n` +
    `I automatically track your problem-solving progress across Codeforces, LeetCode, and AtCoder.\n\n` +
    `Get started:\n` +
    `1. /register codeforces <your_handle>\n` +
    `2. /register leetcode <your_handle>\n` +
    `3. /register atcoder <your_handle>\n\n` +
    `Then check out /roadmap for a structured DSA learning path with 120+ curated LeetCode problems.\n\n` +
    `Use /leaderboard to see point rankings and /whoslacking to call out slackers.`;

  await ctx.reply(text);
}
