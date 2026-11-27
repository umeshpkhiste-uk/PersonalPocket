import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { mock, test } from "node:test";

// expo-crypto is a native module; Node's CSPRNG stands in for it.
mock.module("expo-crypto", {
  namedExports: { getRandomBytesAsync: async (n: number) => webcrypto.getRandomValues(new Uint8Array(n)) },
});
const { decryptString, deriveKey, encryptString, randomHex, sha256 } = await import("../../src/services/crypto.ts");

test("randomHex returns the requested number of random bytes", async () => {
  const a = await randomHex(16);
  assert.match(a, /^[0-9a-f]{32}$/);
  assert.notEqual(a, await randomHex(16));
});

test("deriveKey is deterministic per PIN + salt and differs otherwise", () => {
  const salt = "00112233445566778899aabbccddeeff";
  const key = deriveKey("123456", salt);
  assert.match(key, /^[0-9a-f]{64}$/);
  assert.equal(key, deriveKey("123456", salt));
  assert.notEqual(key, deriveKey("123457", salt));
  assert.notEqual(key, deriveKey("123456", "ffeeddccbbaa99887766554433221100"));
});

test("encrypt/decrypt round-trips and hides the plaintext", () => {
  const key = deriveKey("123456", "00112233445566778899aabbccddeeff");
  const secret = "gmail password: hunter2";
  const ct = encryptString(secret, key);
  assert.ok(!ct.includes("hunter2"));
  assert.equal(decryptString(ct, key), secret);
});

test("a wrong key never yields the plaintext", () => {
  const salt = "00112233445566778899aabbccddeeff";
  const ct = encryptString("top secret", deriveKey("123456", salt));
  let out = "";
  try {
    out = decryptString(ct, deriveKey("654321", salt));
  } catch {
    // malformed UTF-8 throws — also a correct rejection
  }
  assert.notEqual(out, "top secret");
});

test("sha256 matches the known test vector", () => {
  assert.equal(sha256("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});
