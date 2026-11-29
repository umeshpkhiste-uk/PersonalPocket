// Node stand-in for expo-crypto (native module) — same CSPRNG guarantee via Web Crypto.
import { webcrypto } from "node:crypto";

export function getRandomValues(arr) {
  return webcrypto.getRandomValues(arr);
}

export async function getRandomBytesAsync(n) {
  return webcrypto.getRandomValues(new Uint8Array(n));
}
