import type { Context } from 'grammy';
import type { Env } from '../../env';
import { getUserByTelegramId } from '../../db/users';
import {
  getTopicsWithProgress,
  getTopicByName,
  getTopicById,
  getTopicQuestions,
  setUserTopic,
} from '../../db/roadmap';

const POINTS: Record<string, number> = { easy: 1, medium: 2, hard: 4 };

function progressBar(solved: number, total: number, width = 8): string {
  if (total === 0) return '░'.repeat(width);
  const filled = Math.round((solved / total) * width);
  return '█'.repeat(filled) + '░'.repeat(width - filled);
}

// ── /roadmap ──
export async function roadmapCommand(ctx: Context, env: Env): Promise<void> {
  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  const user = await getUserByTelegramId(env.DB, telegramId);
  if (!user) {
    await ctx.reply('Register first with /register <platform> <handle>');
    return;
  }

  const topics = await getTopicsWithProgress(env.DB, user.id);
  const basic = topics.filter((t) => t.category === 'basic');
  const advanced = topics.filter((t) => t.category === 'advanced');

  let text = '📚 DSA Roadmap\n\n';

  text += 'BASIC:\n';
  for (const t of basic) {
    const pct = t.total_questions > 0 ? Math.round((t.solved_count / t.total_questions) * 100) : 0;
    const bar = progressBar(t.solved_count, t.total_questions);
    text += `${t.sort_order}. ${t.display_name} [${t.solved_count}/${t.total_questions}] ${bar} ${pct}%\n`;
  }

  text += '\nADVANCED:\n';
  for (const t of advanced) {
    const pct = t.total_questions > 0 ? Math.round((t.solved_count / t.total_questions) * 100) : 0;
    const bar = progressBar(t.solved_count, t.total_questions);
    text += `${t.sort_order}. ${t.display_name} [${t.solved_count}/${t.total_questions}] ${bar} ${pct}%\n`;
  }

  text += '\nUse /topic <name> to see questions for a topic.';
  text += '\nNames: arrays, twopointers, slidingwindow, stack, binarysearch, linkedlist, strings, sorting, bits, math, trees, heap, backtracking, graphs, dp, greedy, intervals, tries, advgraphs, advdp';

  await ctx.reply(text);
}

// ── /topic <name> ──
export async function topicCommand(ctx: Context, env: Env): Promise<void> {
  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  const user = await getUserByTelegramId(env.DB, telegramId);
  if (!user) {
    await ctx.reply('Register first with /register <platform> <handle>');
    return;
  }

  const args = (ctx.message?.text ?? '').split(/\s+/).slice(1);
  if (args.length === 0) {
    await ctx.reply('Usage: /topic <name>\nExample: /topic arrays\n\nSee /roadmap for all topic names.');
    return;
  }

  const topic = await getTopicByName(env.DB, args[0]);
  if (!topic) {
    await ctx.reply(`Topic "${args[0]}" not found. Use /roadmap to see all topic names.`);
    return;
  }

  const questions = await getTopicQuestions(env.DB, topic.id, user.id);
  const solved = questions.filter((q) => q.solved).length;

  let text = `📖 ${topic.display_name} (${topic.category}) [${solved}/${questions.length}]\n\n`;

  for (const q of questions) {
    const icon = q.solved ? '✅' : '⬜';
    const pts = POINTS[q.difficulty] ?? 1;
    const diffLabel = q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1);
    text += `${icon} ${q.title} [${diffLabel}] +${pts}pt\n`;
    if (!q.solved) {
      text += `   leetcode.com/problems/${q.leetcode_slug}/\n`;
    }
  }

  await ctx.reply(text);
}

// ── /settopic <name> ──
export async function settopicCommand(ctx: Context, env: Env): Promise<void> {
  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  const user = await getUserByTelegramId(env.DB, telegramId);
  if (!user) {
    await ctx.reply('Register first with /register <platform> <handle>');
    return;
  }

  const args = (ctx.message?.text ?? '').split(/\s+/).slice(1);
  if (args.length === 0) {
    await ctx.reply('Usage: /settopic <name>\nExample: /settopic arrays\n\nSee /roadmap for all topic names.');
    return;
  }

  const topic = await getTopicByName(env.DB, args[0]);
  if (!topic) {
    await ctx.reply(`Topic "${args[0]}" not found. Use /roadmap to see all topic names.`);
    return;
  }

  await setUserTopic(env.DB, user.id, topic.id);

  const questions = await getTopicQuestions(env.DB, topic.id, user.id);
  const solved = questions.filter((q) => q.solved).length;
  const nextUnsolved = questions.find((q) => !q.solved);

  let text = `Set your current topic to: ${topic.display_name}\n`;
  text += `Progress: ${solved}/${questions.length}\n`;

  if (nextUnsolved) {
    const pts = POINTS[nextUnsolved.difficulty] ?? 1;
    text += `\nNext up:\n`;
    text += `⬜ ${nextUnsolved.title} [${nextUnsolved.difficulty}] +${pts}pt\n`;
    text += `   leetcode.com/problems/${nextUnsolved.leetcode_slug}/`;
  } else {
    text += `\nAll questions completed! 🎉`;
  }

  await ctx.reply(text);
}

// ── /mytopic ──
export async function mytopicCommand(ctx: Context, env: Env): Promise<void> {
  const telegramId = ctx.from?.id;
  if (!telegramId) return;

  const user = await getUserByTelegramId(env.DB, telegramId);
  if (!user) {
    await ctx.reply('Register first with /register <platform> <handle>');
    return;
  }

  if (!user.current_topic_id) {
    await ctx.reply('You haven\'t set a current topic yet.\nUse /settopic <name> to set one.\nUse /roadmap to see all topics.');
    return;
  }

  const topic = await getTopicById(env.DB, user.current_topic_id);
  if (!topic) {
    await ctx.reply('Your topic was not found. Use /settopic <name> to set a new one.');
    return;
  }

  const questions = await getTopicQuestions(env.DB, topic.id, user.id);
  const solved = questions.filter((q) => q.solved).length;
  const remaining = questions.length - solved;
  const nextUnsolved = questions.find((q) => !q.solved);

  let text = `📍 Current topic: ${topic.display_name}\n`;
  text += `Progress: ${solved}/${questions.length} (${remaining} left)\n`;
  text += `${progressBar(solved, questions.length, 10)} ${Math.round((solved / questions.length) * 100)}%\n`;

  if (nextUnsolved) {
    const pts = POINTS[nextUnsolved.difficulty] ?? 1;
    text += `\nNext unsolved:\n`;
    text += `⬜ ${nextUnsolved.title} [${nextUnsolved.difficulty}] +${pts}pt\n`;
    text += `   leetcode.com/problems/${nextUnsolved.leetcode_slug}/`;
  } else {
    text += `\nAll done! Use /settopic to move to the next topic. 🎉`;
  }

  await ctx.reply(text);
}
