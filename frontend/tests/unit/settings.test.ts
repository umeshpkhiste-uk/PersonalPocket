import assert from "node:assert/strict";
import { test } from "node:test";

import { DEFAULT_SETTINGS, isIdleExpired, normalizeSettings } from "@/src/services/database";
import { formatMinutes, parseAutoLockMinutes } from "@/src/utils/validators";

test("missing or broken saved settings fall back to defaults (5 min, system theme)", () => {
  assert.deepEqual(normalizeSettings(null), DEFAULT_SETTINGS);
  assert.deepEqual(normalizeSettings("{not json"), DEFAULT_SETTINGS);
  assert.equal(DEFAULT_SETTINGS.autoLockMinutes, 5);
  assert.equal(DEFAULT_SETTINGS.theme, "system");
});

test("settings saved before this update keep their values and gain the new ones", () => {
  const s = normalizeSettings(JSON.stringify({ biometricEnabled: false, screenshotProtection: true }));
  assert.deepEqual(s, { biometricEnabled: false, screenshotProtection: true, autoLockMinutes: 5, theme: "system" });
});

test("invalid timeout or theme values are replaced, valid ones kept", () => {
  assert.equal(normalizeSettings(JSON.stringify({ autoLockMinutes: 0 })).autoLockMinutes, 5);
  assert.equal(normalizeSettings(JSON.stringify({ autoLockMinutes: 99999 })).autoLockMinutes, 5);
  assert.equal(normalizeSettings(JSON.stringify({ autoLockMinutes: 12 })).autoLockMinutes, 12);
  assert.equal(normalizeSettings(JSON.stringify({ theme: "purple" })).theme, "system");
  assert.equal(normalizeSettings(JSON.stringify({ theme: "dark" })).theme, "dark");
});

test("idle expiry happens exactly at the timeout", () => {
  const start = 1_000_000;
  assert.ok(!isIdleExpired(start, start + 5 * 60_000 - 1, 5));
  assert.ok(isIdleExpired(start, start + 5 * 60_000, 5));
  assert.ok(isIdleExpired(0, Date.now(), 1), "no recorded activity counts as expired");
});

test("custom timeout accepts whole minutes 1–1440 only", () => {
  assert.equal(parseAutoLockMinutes("7"), 7);
  assert.equal(parseAutoLockMinutes(" 1440 "), 1440);
  for (const bad of ["0", "1441", "2.5", "-3", "abc", ""]) assert.equal(parseAutoLockMinutes(bad), null, bad);
});

test("formatMinutes reads naturally", () => {
  assert.equal(formatMinutes(1), "1 minute");
  assert.equal(formatMinutes(15), "15 minutes");
  assert.equal(formatMinutes(60), "1 hour");
  assert.equal(formatMinutes(120), "2 hours");
  assert.equal(formatMinutes(90), "90 minutes");
});
