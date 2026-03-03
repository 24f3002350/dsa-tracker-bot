export interface Env {
  DB: D1Database;
  BOT_TOKEN: string;
  GROUP_CHAT_ID: string;
  WEBHOOK_SECRET: string;
  BOT_INFO?: string; // Cached JSON from getMe — set after running /setup
}
