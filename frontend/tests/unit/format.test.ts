import assert from "node:assert/strict";
import { test } from "node:test";

import { formatCurrency, formatDate, initials, parseDate, toDateKey } from "@/src/utils/format";

test("initials takes the first letter of up to two words", () => {
  assert.equal(initials("google account settings"), "GA");
  assert.equal(initials(""), "?");
  assert.equal(initials(undefined), "?");
});

test("formatDate shows a dash for missing dates and echoes invalid ones", () => {
  assert.equal(formatDate(undefined), "—");
  assert.equal(formatDate("not a date"), "not a date");
  assert.match(formatDate("2026-11-27T10:00:00Z"), /27 Nov 2026/);
});


test("formatCurrency reads grouped amounts instead of stopping at the first comma", () => {
  assert.equal(formatCurrency("1,50,000"), "₹1,50,000");
  assert.equal(formatCurrency("₹ 2,000.5"), "₹2,000.5");
  assert.equal(formatCurrency(1500), "₹1,500");
  assert.equal(formatCurrency("abc"), "—");
  assert.equal(formatCurrency(""), "—");
});

test("date-only values are local calendar dates and round-trip", () => {
  const d = parseDate("2026-03-05")!;
  assert.deepEqual([d.getFullYear(), d.getMonth(), d.getDate()], [2026, 2, 5]);
  assert.equal(toDateKey(d), "2026-03-05");
  assert.equal(toDateKey(new Date(2026, 0, 9)), "2026-01-09");
});

test("parseDate accepts old ISO timestamps and rejects junk (so the native picker never gets an invalid date)", () => {
  assert.ok(parseDate("2026-11-27T18:30:00.000Z"));
  assert.equal(parseDate("not a date"), null);
  assert.equal(parseDate(""), null);
  assert.equal(parseDate(undefined), null);
});
