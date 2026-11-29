// The vault "database": storage keys, sealing/opening the encrypted vault, backup files and restore merging.
// Pure functions (no React Native) so they can be tested under Node; VaultContext does the I/O.
import type { ActionResult, BackupFile, VaultSettings } from "../types";
import { parseAutoLockMinutes } from "../utils/validators";
import { ALL_CATEGORIES, emptyData, type CustomCategoryDef, type VaultData, type VaultRecord } from "../vault/schema";
import { decryptString, deriveKey, encryptString } from "./crypto";

export const STORAGE_KEYS = {
  salt: "pp_salt",
  verifier: "pp_verifier",
  biometricKey: "pp_biokey",
  data: "pp_data",
  settings: "pp_settings",
  webSession: "pp_web_session_key",
  webLastActive: "pp_web_last_active",
} as const;

export const DEFAULT_SETTINGS: VaultSettings = {
  biometricEnabled: true,
  screenshotProtection: true,
  autoLockMinutes: 5,
  theme: "system",
};

/** Saved settings merged over defaults; bad or missing values fall back to the default. */
export function normalizeSettings(raw: string | null | undefined): VaultSettings {
  let p: any = {};
  try {
    p = raw ? JSON.parse(raw) : {};
  } catch {
    p = {};
  }
  return {
    biometricEnabled: typeof p.biometricEnabled === "boolean" ? p.biometricEnabled : DEFAULT_SETTINGS.biometricEnabled,
    screenshotProtection: typeof p.screenshotProtection === "boolean" ? p.screenshotProtection : DEFAULT_SETTINGS.screenshotProtection,
    autoLockMinutes: parseAutoLockMinutes(p.autoLockMinutes ?? "") ?? DEFAULT_SETTINGS.autoLockMinutes,
    theme: p.theme === "light" || p.theme === "dark" || p.theme === "system" ? p.theme : DEFAULT_SETTINGS.theme,
  };
}

/** True when the vault has been idle for at least the auto-lock time. */
export function isIdleExpired(lastActive: number, now: number, minutes: number): boolean {
  return now - lastActive >= minutes * 60_000;
}

/** Fills in any category missing from older vaults. */
export function normalizeVault(parsed: Partial<VaultData> | null | undefined): VaultData {
  const base = emptyData();
  if (!parsed) return base;
  for (const cat of ALL_CATEGORIES) base[cat] = Array.isArray(parsed[cat]) ? parsed[cat]! : [];
  // User-created categories: keep well-formed definitions and only their records.
  const defs = (Array.isArray(parsed.customCategories) ? parsed.customCategories : []).filter(
    (c): c is CustomCategoryDef => !!c && typeof c.id === "string" && typeof c.title === "string",
  );
  if (defs.length) {
    base.customCategories = defs;
    base.customRecords = Object.fromEntries(
      defs.map((c) => [c.id, Array.isArray(parsed.customRecords?.[c.id]) ? parsed.customRecords![c.id] : []]),
    );
  }
  const hidden = Array.isArray(parsed.hiddenCategories) ? parsed.hiddenCategories.filter((c) => ALL_CATEGORIES.includes(c)) : [];
  if (hidden.length) base.hiddenCategories = hidden;
  return base;
}

export function sealVault(data: VaultData, key: string): string {
  return encryptString(JSON.stringify(data), key);
}

/** Decrypts the stored vault; an unreadable vault opens as empty rather than crashing. */
export function openVault(cipher: string | null | undefined, key: string): VaultData {
  if (!cipher) return emptyData();
  try {
    return normalizeVault(JSON.parse(decryptString(cipher, key)));
  } catch {
    return emptyData();
  }
}

export function buildBackup(data: VaultData, key: string, salt: string, now = new Date()): BackupFile {
  return {
    app: "PersonalPocket",
    format: "encrypted-backup-v2",
    exportedAt: now.toISOString(),
    note: "This backup is AES-encrypted with your PIN. Keep it private.",
    salt,
    cipher: sealVault(data, key),
  };
}

export function parseBackup(text: string): BackupFile | null {
  try {
    const p = JSON.parse(text.trim());
    return p?.app === "PersonalPocket" && typeof p.cipher === "string" ? (p as BackupFile) : null;
  } catch {
    return null;
  }
}

/** Decrypts a backup with the PIN used when it was made. v1 backups have no salt, so `fallbackSalt` (this device's) is used. */
export function openBackup(backup: BackupFile, pin: string, fallbackSalt: string): Partial<VaultData> | null {
  try {
    const parsed = JSON.parse(decryptString(backup.cipher, deriveKey(pin, backup.salt || fallbackSalt)));
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

/** Merges one category's records: adds missing ones; replaces one only if the backup copy is newer. */
function mergeList(list: VaultRecord[], incoming: VaultRecord[] | undefined, counts: { added: number; updated: number }): VaultRecord[] {
  const out = [...list];
  for (const rec of incoming ?? []) {
    if (!rec?.id) continue;
    const i = out.findIndex((r) => r.id === rec.id);
    if (i < 0) {
      out.push(rec);
      counts.added++;
    } else if ((rec.updatedAt ?? "") > (out[i].updatedAt ?? "")) {
      out[i] = rec;
      counts.updated++;
    }
  }
  return out;
}

/** Adds records (and user categories) missing from `current`; replaces a record only if the backup copy is newer. */
export function mergeVaults(current: VaultData, restored: Partial<VaultData>): { next: VaultData; added: number; updated: number } {
  const counts = { added: 0, updated: 0 };
  const next: VaultData = { ...current };
  for (const cat of ALL_CATEGORIES) next[cat] = mergeList(current[cat], restored[cat], counts);
  // A deleted built-in comes back if the backup has items for it.
  if (current.hiddenCategories?.length) {
    const hidden = current.hiddenCategories.filter((c) => !next[c].length);
    next.hiddenCategories = hidden.length ? hidden : undefined;
  }

  const restoredDefs = (restored.customCategories ?? []).filter((c) => c?.id && c?.title);
  if (restoredDefs.length) {
    const defs = [...(current.customCategories ?? [])];
    const records = { ...(current.customRecords ?? {}) };
    for (const def of restoredDefs) {
      if (!defs.some((d) => d.id === def.id)) defs.push(def);
      records[def.id] = mergeList(records[def.id] ?? [], restored.customRecords?.[def.id], counts);
    }
    next.customCategories = defs;
    next.customRecords = records;
  }
  return { next, ...counts };
}

export function restoreMessage(added: number, updated: number): string {
  return added + updated === 0 ? "Everything in this backup is already in your vault." : `Restored ${added} new and ${updated} updated item(s).`;
}

export type { ActionResult };
