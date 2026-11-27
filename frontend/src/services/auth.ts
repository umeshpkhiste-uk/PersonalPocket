// PIN → key handling. The PIN is never stored: only a random salt and sha256(key) (the "verifier").
import { deriveKey, randomHex, sha256 } from "./crypto";

export interface PinCredentials {
  salt: string;
  key: string;
  verifier: string;
}

/** New salt + key + verifier for a PIN (setup and PIN change). */
export async function createPinCredentials(pin: string): Promise<PinCredentials> {
  const salt = await randomHex(16);
  const key = deriveKey(pin, salt);
  return { salt, key, verifier: sha256(key) };
}

/** The vault key if `pin` matches the stored verifier, otherwise null. */
export function keyForPin(pin: string, salt: string, verifier: string): string | null {
  if (!salt || !verifier) return null;
  const key = deriveKey(pin, salt);
  return sha256(key) === verifier ? key : null;
}

/** True if a key (e.g. from the web session) still matches the stored verifier. */
export function isKeyValid(key: string, verifier: string): boolean {
  return Boolean(key && verifier) && sha256(key) === verifier;
}
