export function formatCurrency(value?: number | string | null): string {
  if (value === undefined || value === null || value === "") return "—";
  // Users type grouped amounts ("1,50,000", "₹ 2,000"); parseFloat alone would stop at the first comma.
  const num = typeof value === "string" ? parseFloat(value.replace(/[,\s₹]/g, "")) : value;
  if (isNaN(num)) return "—";
  try {
    return "₹" + num.toLocaleString("en-IN", { maximumFractionDigits: 2 });
  } catch {
    return "₹" + String(num);
  }
}

/** Local calendar date as "YYYY-MM-DD" (how date fields are stored). */
export function toDateKey(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Parses a stored date. "YYYY-MM-DD" is a local calendar date (not UTC midnight, which shows the
 *  previous day west of UTC); full ISO timestamps from older entries still work. Null if invalid. */
export function parseDate(value?: string | null): Date | null {
  if (!value) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

export function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = parseDate(iso);
  if (!d) return String(iso);
  try {
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

export function formatRelativeTime(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  const seconds = Math.max(0, (Date.now() - d.getTime()) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return formatDate(iso);
}


export function initials(name?: string): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("") || "?";
}
