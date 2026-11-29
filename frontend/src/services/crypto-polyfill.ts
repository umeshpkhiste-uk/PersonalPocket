// crypto-js needs crypto.getRandomValues (for AES salts) and looks it up once, when it first loads.
// Browsers have it; React Native (Hermes) doesn't, so phones threw "Native crypto module could not be
// used to get secure random number" on the first save. Must be imported before crypto-js.
import { getRandomValues } from "expo-crypto";

const g = globalThis as { crypto?: { getRandomValues?: unknown } };
if (typeof g.crypto?.getRandomValues !== "function") {
  g.crypto = { ...(g.crypto ?? {}), getRandomValues };
}
