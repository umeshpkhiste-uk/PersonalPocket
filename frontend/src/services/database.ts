// The vault "database": storage keys, sealing/opening the encrypted vault, backup files and restore merging.
// Pure functions (no React Native) so they can be tested under Node; VaultContext does the I/O.
import type { ActionResult, BackupFile, VaultSettings } from "../types";
import { parseAutoLockMinutes } from "../utils/validators";
import { emptyData, type Category, type VaultData } from "../vault/schema";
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
  for (const cat of Object.keys(base) as Category[]) base[cat] = Array.isArray(parsed[cat]) ? parsed[cat]! : [];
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

/** Adds records missing from `current`; replaces one only if the backup copy is newer. */
export function mergeVaults(current: VaultData, restored: Partial<VaultData>): { next: VaultData; added: number; updated: number } {
  const next = { ...current };
  let added = 0;
  let updated = 0;
  for (const cat of Object.keys(next) as Category[]) {
    const list = [...next[cat]];
    for (const rec of restored[cat] ?? []) {
      if (!rec?.id) continue;
      const i = list.findIndex((r) => r.id === rec.id);
      if (i < 0) {
        list.push(rec);
        added++;
      } else if ((rec.updatedAt ?? "") > (list[i].updatedAt ?? "")) {
        list[i] = rec;
        updated++;
      }
    }
    next[cat] = list;
  }
  return { next, added, updated };
}

export function restoreMessage(added: number, updated: number): string {
  return added + updated === 0 ? "Everything in this backup is already in your vault." : `Restored ${added} new and ${updated} updated item(s).`;
}

export type { ActionResult };
