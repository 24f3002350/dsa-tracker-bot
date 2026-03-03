import type { Platform } from '../types';

/** Validate that a handle exists on the given platform. Returns true if valid. */
export async function validateHandle(platform: Platform, handle: string): Promise<boolean> {
  try {
    switch (platform) {
      case 'codeforces': {
        const res = await fetch(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`);
        if (!res.ok) return false;
        const data = await res.json() as { status: string };
        return data.status === 'OK';
      }
      case 'leetcode': {
        const res = await fetch(`https://alfa-leetcode-api.onrender.com/${encodeURIComponent(handle)}`);
        if (!res.ok) return false;
        const data = await res.json() as { errors?: unknown };
        return !data.errors;
      }
      case 'atcoder': {
        // AtCoder Problems API returns empty array for non-existent users, so check user page
        const res = await fetch(`https://atcoder.jp/users/${encodeURIComponent(handle)}`);
        return res.ok;
      }
    }
  } catch {
    return false;
  }
}
