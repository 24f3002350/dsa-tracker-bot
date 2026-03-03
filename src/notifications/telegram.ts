import type { Env } from '../env';
import type { Platform, PlatformSubmission, User } from '../types';
import { platformTag, platformName, problemUrl, formatLeaderboardRow } from '../utils/format';
import { getLeaderboard } from '../db/submissions';
import { getAllGroupChatIds } from '../db/groups';
import { getWeekStartUnix } from '../utils/time';

export async function notifyNewSolve(
  env: Env,
  user: User,
  platform: Platform,
  sub: PlatformSubmission,
): Promise<void> {
  const diffBadge = sub.difficulty ? ` [${sub.difficulty}]` : '';
  const link = problemUrl(platform, sub.problem_id, sub.contest_id);

  const text =
    `${platformTag(platform)} *${user.display_name}* solved a problem!\n\n` +
    `*${sub.problem_name}*${diffBadge}\n` +
    `Platform: ${platformName(platform)}\n` +
    `${link}`;

  await sendMessage(env, env.GROUP_CHAT_ID, text, 'Markdown');
}

export async function notifyBatchSolves(
  env: Env,
  solves: Array<{ user: User; platform: Platform; sub: PlatformSubmission }>,
): Promise<void> {
  const lines = solves.map(({ user, platform, sub }) => {
    const diff = sub.difficulty ? ` [${sub.difficulty}]` : '';
    return `  ${platformTag(platform)} ${user.display_name}: ${sub.problem_name}${diff}`;
  });

  const text = `New solves detected:\n\n${lines.join('\n')}`;
  await sendMessage(env, env.GROUP_CHAT_ID, text);
}

/**
 * Send the weekly leaderboard summary to ALL registered groups.
 * Called by the Sunday 9 PM IST cron.
 */
export async function sendWeeklySummary(env: Env): Promise<void> {
  const chatIds = await getAllGroupChatIds(env.DB);
  if (chatIds.length === 0) return;

  const weekStart = getWeekStartUnix(330); // IST

  for (const chatId of chatIds) {
    const rows = await getLeaderboard(env.DB, chatId, weekStart);

    if (rows.length === 0) continue;

    const totalSolves = rows.reduce((sum, r) => sum + r.solve_count, 0);
    const topSolver = rows[0];

    const totalPoints = rows.reduce((sum, r) => sum + r.points, 0);

    let text = `📊 *Weekly Leaderboard*\n\n`;
    text += `Total: *${totalSolves}* solves, *${totalPoints}* points\n`;
    if (topSolver.points > 0) {
      text += `Top solver: *${topSolver.display_name}* (${topSolver.points} pts) 🏆\n`;
    }
    text += `\n`;

    rows.forEach((r, i) => {
      text += `${i + 1}. ${r.display_name} — ${r.points} pts | ${r.solve_count} solves (CF:${r.cf} LC:${r.lc} AC:${r.ac})\n`;
    });

    text += `\n_Easy=1pt  Medium=2pt  Hard=4pt_`;
    text += `\nNew week starts now. Let's go! 💪`;

    await sendMessage(env, chatId.toString(), text, 'Markdown');
  }
}

export async function sendMessage(
  env: Env,
  chatId: string,
  text: string,
  parseMode?: 'Markdown' | 'HTML',
): Promise<void> {
  const body: Record<string, unknown> = { chat_id: chatId, text };
  if (parseMode) body.parse_mode = parseMode;

  const res = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error(`Telegram sendMessage failed: ${res.status} ${err}`);
  }
}
