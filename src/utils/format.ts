import type { Platform } from '../types';

const PLATFORM_EMOJI: Record<Platform, string> = {
  codeforces: 'CF',
  leetcode: 'LC',
  atcoder: 'AC',
};

const PLATFORM_NAME: Record<Platform, string> = {
  codeforces: 'Codeforces',
  leetcode: 'LeetCode',
  atcoder: 'AtCoder',
};

export function platformTag(p: Platform): string {
  return `[${PLATFORM_EMOJI[p]}]`;
}

export function platformName(p: Platform): string {
  return PLATFORM_NAME[p];
}

export function problemUrl(platform: Platform, problemId: string, contestId?: string | null): string {
  switch (platform) {
    case 'codeforces': {
      if (contestId) {
        // problemId is like "A", "B1", contestId is number string
        return `https://codeforces.com/contest/${contestId}/problem/${problemId}`;
      }
      // problemId is stored as "contestId-index" e.g. "2201-G"
      const parts = problemId.split('-');
      if (parts.length === 2) {
        return `https://codeforces.com/contest/${parts[0]}/problem/${parts[1]}`;
      }
      return `https://codeforces.com`;
    }
    case 'leetcode':
      return `https://leetcode.com/problems/${problemId}/`;
    case 'atcoder': {
      // problemId like "abc301_a", contestId like "abc301"
      if (contestId) {
        return `https://atcoder.jp/contests/${contestId}/tasks/${problemId}`;
      }
      return `https://atcoder.jp`;
    }
  }
}

export function escapeMarkdown(text: string): string {
  return text.replace(/[_*[\]()~`>#+\-=|{}.!]/g, '\\$&');
}

export function formatLeaderboardRow(rank: number, name: string, count: number, details: string): string {
  const medal = rank === 1 ? '1.' : rank === 2 ? '2.' : rank === 3 ? '3.' : `${rank}.`;
  return `${medal} ${name} — ${count} solves ${details}`;
}
