import assert from "node:assert/strict";
import { test } from "node:test";

import { createPinCredentials, isKeyValid, keyForPin } from "@/src/services/auth";

test("credentials unlock with the same PIN only", async () => {
  const c = await createPinCredentials("246810");
  assert.equal(keyForPin("246810", c.salt, c.verifier), c.key);
  assert.equal(keyForPin("246811", c.salt, c.verifier), null);
});

test("the verifier is not the key and the PIN is not stored", async () => {
  const c = await createPinCredentials("246810");
  assert.notEqual(c.verifier, c.key);
  assert.ok(!JSON.stringify({ salt: c.salt, verifier: c.verifier }).includes("246810"));
});

test("each setup gets a fresh salt, so the same PIN gives a different key", async () => {
  const [a, b] = await Promise.all([createPinCredentials("111111"), createPinCredentials("111111")]);
  assert.notEqual(a.salt, b.salt);
  assert.notEqual(a.key, b.key);
});

test("missing salt or verifier never unlocks", () => {
  assert.equal(keyForPin("123456", "", "abc"), null);
  assert.equal(keyForPin("123456", "abc", ""), null);
});

test("isKeyValid accepts the real key and rejects anything else", async () => {
  const c = await createPinCredentials("123456");
  assert.ok(isKeyValid(c.key, c.verifier));
  assert.ok(!isKeyValid("deadbeef", c.verifier));
  assert.ok(!isKeyValid("", c.verifier));
});
