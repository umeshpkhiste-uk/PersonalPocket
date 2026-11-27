import assert from "node:assert/strict";
import { test } from "node:test";

import { formatDate, genId, initials } from "../../src/utils/format.ts";

test("initials takes the first letter of up to two words", () => {
  assert.equal(initials("google account settings"), "GA");
  assert.equal(initials(""), "?");
  assert.equal(initials(undefined), "?");
});

test("genId returns unique ids", () => {
  assert.notEqual(genId(), genId());
});

test("formatDate shows a dash for missing dates and echoes invalid ones", () => {
  assert.equal(formatDate(undefined), "—");
  assert.equal(formatDate("not a date"), "not a date");
  assert.match(formatDate("2026-11-27T10:00:00Z"), /27 Nov 2026/);
});
