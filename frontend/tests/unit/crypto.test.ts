import assert from "node:assert/strict";
import { test } from "node:test";

import { decryptString, deriveKey, encryptString, randomHex, sha256 } from "@/src/services/crypto";

const SALT = "00112233445566778899aabbccddeeff";

test("randomHex returns the requested number of random bytes", async () => {
  const a = await randomHex(16);
  assert.match(a, /^[0-9a-f]{32}$/);
  assert.notEqual(a, await randomHex(16));
});

test("deriveKey is deterministic per PIN + salt and differs otherwise", () => {
  const key = deriveKey("123456", SALT);
  assert.match(key, /^[0-9a-f]{64}$/);
  assert.equal(key, deriveKey("123456", SALT));
  assert.notEqual(key, deriveKey("123457", SALT));
  assert.notEqual(key, deriveKey("123456", "ffeeddccbbaa99887766554433221100"));
});

test("encrypt/decrypt round-trips and hides the plaintext", () => {
  const key = deriveKey("123456", SALT);
  const ct = encryptString("gmail password: hunter2", key);
  assert.ok(!ct.includes("hunter2"));
  assert.equal(decryptString(ct, key), "gmail password: hunter2");
});

test("a wrong key never yields the plaintext", () => {
  const ct = encryptString("top secret", deriveKey("123456", SALT));
  let out = "";
  try {
    out = decryptString(ct, deriveKey("654321", SALT));
  } catch {
    // malformed UTF-8 throws — also a correct rejection
  }
  assert.notEqual(out, "top secret");
});

test("sha256 matches the known test vector", () => {
  assert.equal(sha256("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});
