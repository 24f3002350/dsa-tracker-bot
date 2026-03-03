/** Get Unix timestamp for start of "today" in a given timezone offset (minutes from UTC). */
export function getTodayStartUnix(tzOffsetMinutes: number): number {
  const now = Date.now();
  const localMs = now + tzOffsetMinutes * 60_000;
  const localDate = new Date(localMs);
  const localMidnight = new Date(
    localDate.getUTCFullYear(),
    localDate.getUTCMonth(),
    localDate.getUTCDate(),
  );
  return Math.floor((localMidnight.getTime() - tzOffsetMinutes * 60_000) / 1000);
}

/** Get Unix timestamp for start of the current ISO week (Monday) in the given timezone. */
export function getWeekStartUnix(tzOffsetMinutes: number): number {
  const now = Date.now();
  const localMs = now + tzOffsetMinutes * 60_000;
  const localDate = new Date(localMs);
  const day = localDate.getUTCDay(); // 0=Sun, 1=Mon, ...
  const diff = day === 0 ? 6 : day - 1; // days since Monday
  const mondayMs = localMs - diff * 86_400_000;
  const monday = new Date(mondayMs);
  const mondayMidnight = new Date(
    monday.getUTCFullYear(),
    monday.getUTCMonth(),
    monday.getUTCDate(),
  );
  return Math.floor((mondayMidnight.getTime() - tzOffsetMinutes * 60_000) / 1000);
}

/** Get Unix timestamp for N days ago. */
export function daysAgo(n: number): number {
  return Math.floor(Date.now() / 1000) - n * 86400;
}

/** Current Unix timestamp in seconds. */
export function nowUnix(): number {
  return Math.floor(Date.now() / 1000);
}
