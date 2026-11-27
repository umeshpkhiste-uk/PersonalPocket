// Input checks shared by screens. Pure functions — Node-testable.

export const PIN_LENGTH = 6;

export function isValidPin(pin: string): boolean {
  return new RegExp(`^\\d{${PIN_LENGTH}}$`).test(pin);
}

/** Keeps only digits, capped at the PIN length (for text inputs that take a PIN). */
export function sanitizePin(input: string): string {
  return input.replace(/\D/g, "").slice(0, PIN_LENGTH);
}

// Bare domains ("accounts.google.com") or full http(s) URLs; no spaces.
// shortcut: no TLD list, so "john.doe" also matches; add one if that misfires on usernames.
const WEBSITE_RE = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i;

export function isWebsite(value: string): boolean {
  return WEBSITE_RE.test(value.trim());
}

/** Adds https:// to a bare domain so it can be opened. */
export function toWebUrl(value: string): string {
  const v = value.trim();
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

export function isBlank(value: unknown): boolean {
  return value === undefined || value === null || String(value).trim() === "";
}

// Session timeout (auto-lock), in whole minutes.
export const AUTO_LOCK_PRESETS = [1, 2, 5, 10, 15, 30, 60] as const;
export const AUTO_LOCK_MIN = 1;
export const AUTO_LOCK_MAX = 1440; // 24 hours

/** Parses a typed minutes value; null if it isn't a whole number from 1 to 1440. */
export function parseAutoLockMinutes(input: string | number): number | null {
  const text = String(input).trim();
  if (!/^\d+$/.test(text)) return null;
  const n = Number(text);
  return n >= AUTO_LOCK_MIN && n <= AUTO_LOCK_MAX ? n : null;
}

export function formatMinutes(n: number): string {
  if (n % 60 === 0 && n >= 60) return n === 60 ? "1 hour" : `${n / 60} hours`;
  return n === 1 ? "1 minute" : `${n} minutes`;
}
