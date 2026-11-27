import assert from "node:assert/strict";
import { test } from "node:test";

import { redact } from "@/src/utils/logger";

test("redact masks key-like hex and base64 strings", () => {
  const key = "a".repeat(64);
  assert.equal(redact(`key=${key}`), "key=[redacted]");
  assert.equal(redact("U2FsdGVkX1+abcdefghijklmnopqrstuvwxyz0123456789=="), "[redacted]");
});

test("redact leaves normal text and non-strings alone", () => {
  assert.equal(redact("Could not create backup."), "Could not create backup.");
  assert.equal(redact(42), 42);
  assert.equal(redact(new Error(`bad ${"f".repeat(40)}`)), "Error: bad [redacted]");
});
