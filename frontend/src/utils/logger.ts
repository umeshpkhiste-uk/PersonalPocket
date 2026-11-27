// The only place the app may log. Vault data must never reach logs, so:
// - debug/info are dropped outside development builds;
// - anything that looks like key material (long hex/base64) is masked.
declare const __DEV__: boolean | undefined;

const isDev = typeof __DEV__ !== "undefined" ? __DEV__ : process.env.NODE_ENV !== "production";
const SECRETISH = /\b[0-9a-f]{32,}\b|\b[A-Za-z0-9+/]{40,}={0,2}/gi;

export function redact(value: unknown): unknown {
  if (typeof value === "string") return value.replace(SECRETISH, "[redacted]");
  if (value instanceof Error) return `${value.name}: ${redact(value.message)}`;
  return value;
}

export const logger = {
  debug: (...args: unknown[]) => isDev && console.debug("[PP]", ...args.map(redact)),
  info: (...args: unknown[]) => isDev && console.info("[PP]", ...args.map(redact)),
  warn: (...args: unknown[]) => console.warn("[PP]", ...args.map(redact)),
  error: (...args: unknown[]) => console.error("[PP]", ...args.map(redact)),
};
