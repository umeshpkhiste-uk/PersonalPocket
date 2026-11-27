import assert from "node:assert/strict";
import { test } from "node:test";

import { isBlank, isValidPin, isWebsite, sanitizePin, toWebUrl } from "@/src/utils/validators";

test("PINs must be exactly 6 digits", () => {
  assert.ok(isValidPin("012345"));
  for (const bad of ["12345", "1234567", "12345a", "", " 123456"]) assert.ok(!isValidPin(bad), bad);
});

test("sanitizePin keeps digits only, capped at 6", () => {
  assert.equal(sanitizePin("12-34 56 78"), "123456");
  assert.equal(sanitizePin("abc"), "");
});

test("isWebsite accepts domains and http(s) URLs only", () => {
  for (const ok of ["google.com", "accounts.google.com", "https://bank.example/login", " http://a.io "]) assert.ok(isWebsite(ok), ok);
  // shortcut: "john.doe" passes (no TLD list); add one if usernames start showing "Open Website".
  for (const bad of ["user@mail.com", "not a url", "ftp://x.com", "123.45"]) assert.ok(!isWebsite(bad), bad);
});

test("toWebUrl adds https:// only when missing", () => {
  assert.equal(toWebUrl("google.com"), "https://google.com");
  assert.equal(toWebUrl("http://a.io"), "http://a.io");
});

test("isBlank", () => {
  assert.ok(isBlank(undefined) && isBlank(null) && isBlank("  "));
  assert.ok(!isBlank(0) && !isBlank("x"));
});
