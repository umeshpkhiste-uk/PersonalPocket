import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { mock, test } from "node:test";

mock.module("expo-crypto", {
  namedExports: { getRandomBytesAsync: async (n: number) => webcrypto.getRandomValues(new Uint8Array(n)) },
});
const { decryptString, deriveKey, encryptString, randomHex, sha256 } = await import("../../src/services/crypto.ts");

// Mirrors how VaultContext seals the vault: salted key, sha256 verifier, AES over the JSON.
async function seal(pin: string, data: unknown) {
  const salt = await randomHex(16);
  const key = deriveKey(pin, salt);
  return { salt, verifier: sha256(key), blob: encryptString(JSON.stringify(data), key) };
}

function open(pin: string, sealed: { salt: string; verifier: string; blob: string }) {
  const key = deriveKey(pin, sealed.salt);
  if (sha256(key) !== sealed.verifier) return null;
  return JSON.parse(decryptString(sealed.blob, key));
}

const data = { credentials: [{ id: "1", site: "bank.example", password: "s3cret!" }], notes: [] };

test("a sealed vault opens with the right PIN and keeps every field", async () => {
  const sealed = await seal("246810", data);
  assert.deepEqual(open("246810", sealed), data);
});

test("the wrong PIN is rejected by the verifier before decrypting", async () => {
  assert.equal(open("000000", await seal("246810", data)), null);
});

test("nothing readable leaks into the stored blob", async () => {
  const sealed = await seal("246810", data);
  const stored = JSON.stringify(sealed);
  for (const s of ["s3cret!", "bank.example", "246810"]) assert.ok(!stored.includes(s), s);
});

test("sealing the same data twice uses a fresh salt each time", async () => {
  const a = await seal("111111", data);
  const b = await seal("111111", data);
  assert.notEqual(a.salt, b.salt);
  assert.notEqual(a.blob, b.blob);
});
