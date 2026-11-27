// VaultContext — the security core of PersonalPocket.
// Holds vault status, the in-memory decryption key, decrypted records,
// settings, auto-lock timing, biometric unlock, export and permanent wipe.

import * as LocalAuthentication from "expo-local-authentication";
import * as ScreenCapture from "expo-screen-capture";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Platform } from "react-native";

import { storage } from "@/src/services/storage";
import { genId } from "@/src/utils/format";
import {
  decryptString,
  deriveKey,
  encryptString,
  randomHex,
  sha256,
} from "@/src/services/crypto";
import {
  buildSampleData,
  Category,
  emptyData,
  VaultData,
  VaultRecord,
} from "@/src/vault/schema";

const K_SALT = "pp_salt";
const K_VERIFIER = "pp_verifier";
const K_BIOKEY = "pp_biokey";
const K_DATA = "pp_data";
const K_SETTINGS = "pp_settings";
const K_WEB_SESSION = "pp_web_session_key";

// Web only: a page refresh reruns the whole app, wiping keyRef (plain JS
// memory) and forcing re-entry of the PIN. sessionStorage survives a refresh
// but is cleared when the tab/browser closes, so we use it to carry the
// unlocked key across refreshes within the same browser session only —
// lock()/idle-timeout/wipeAll all clear it too. Native (iOS/Android) never
// touches this; the in-memory-only key there is intentional and unaffected.
function webSessionGetKey(): string | null {
  if (Platform.OS !== "web" || typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(K_WEB_SESSION) || null;
  } catch {
    return null;
  }
}
function webSessionSetKey(key: string | null) {
  if (Platform.OS !== "web" || typeof window === "undefined") return;
  try {
    if (key) window.sessionStorage.setItem(K_WEB_SESSION, key);
    else window.sessionStorage.removeItem(K_WEB_SESSION);
  } catch {
    /* ignore (private browsing, storage disabled, etc.) */
  }
}

export type VaultStatus = "loading" | "needs_setup" | "locked" | "unlocked";

export interface VaultSettings {
  biometricEnabled: boolean;
  screenshotProtection: boolean;
}

const DEFAULT_SETTINGS: VaultSettings = {
  biometricEnabled: true,
  screenshotProtection: true,
};

interface VaultContextValue {
  status: VaultStatus;
  data: VaultData | null;
  settings: VaultSettings;
  biometricAvailable: boolean;
  setupPin: (pin: string) => Promise<void>;
  unlockWithPin: (pin: string) => Promise<boolean>;
  unlockWithBiometric: () => Promise<boolean>;
  lock: () => void;
  getRecord: (category: Category, id: string) => VaultRecord | undefined;
  upsertRecord: (category: Category, record: VaultRecord) => Promise<void>;
  deleteRecord: (category: Category, id: string) => Promise<void>;
  updateSettings: (partial: Partial<VaultSettings>) => Promise<void>;
  exportVault: () => Promise<{ ok: boolean; message: string }>;
  checkPin: (pin: string) => Promise<boolean>;
  changePin: (currentPin: string, nextPin: string) => Promise<{ ok: boolean; message: string }>;
  restoreBackup: (backupText: string, pin: string) => Promise<{ ok: boolean; message: string }>;
  wipeAll: () => Promise<void>;
}

const VaultContext = createContext<VaultContextValue | null>(null);

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<VaultStatus>("loading");
  const [data, setData] = useState<VaultData | null>(null);
  const [settings, setSettings] = useState<VaultSettings>(DEFAULT_SETTINGS);
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  const keyRef = useRef<string | null>(null);
  const settingsRef = useRef<VaultSettings>(DEFAULT_SETTINGS);
  settingsRef.current = settings;

  // ---- bootstrap ---------------------------------------------------------
  useEffect(() => {
    (async () => {
      const [hasHardware, enrolled] = await Promise.all([
        LocalAuthentication.hasHardwareAsync().catch(() => false),
        LocalAuthentication.isEnrolledAsync().catch(() => false),
      ]);
      setBiometricAvailable(Boolean(hasHardware && enrolled));

      const savedSettings = await storage.getItem<string>(K_SETTINGS, "");
      if (savedSettings) {
        try {
          setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) });
        } catch {
          /* keep defaults */
        }
      }

      const salt = await storage.secureGet<string>(K_SALT, "");
      if (!salt) {
        setStatus("needs_setup");
        return;
      }

      const sessionKey = webSessionGetKey();
      if (sessionKey) {
        const verifier = await storage.secureGet<string>(K_VERIFIER, "");
        if (verifier && sha256(sessionKey) === verifier) {
          await finishUnlock(sessionKey);
          return;
        }
        webSessionSetKey(null); // stale/invalid — don't trust it
      }
      setStatus("locked");
    })();
  }, []);

  // ---- screenshot protection ---------------------------------------------
  useEffect(() => {
    if (Platform.OS === "web") return;
    if (settings.screenshotProtection && status === "unlocked") {
      ScreenCapture.preventScreenCaptureAsync().catch(() => {});
    } else {
      ScreenCapture.allowScreenCaptureAsync().catch(() => {});
    }
  }, [settings.screenshotProtection, status]);

  // ---- persistence helpers ------------------------------------------------
  const persistData = useCallback(async (next: VaultData) => {
    if (!keyRef.current) return;
    const cipher = encryptString(JSON.stringify(next), keyRef.current);
    await storage.setItem(K_DATA, cipher);
  }, []);

  const persistSettings = useCallback(async (next: VaultSettings) => {
    await storage.setItem(K_SETTINGS, JSON.stringify(next));
  }, []);

  const loadData = useCallback(async (): Promise<VaultData> => {
    const cipher = await storage.getItem<string>(K_DATA, "");
    if (!cipher || !keyRef.current) return emptyData();
    try {
      const json = decryptString(cipher, keyRef.current);
      const parsed = JSON.parse(json) as VaultData;
      return {
        credentials: parsed.credentials ?? [],
        banking: parsed.banking ?? [],
        investments: parsed.investments ?? [],
        loans: parsed.loans ?? [],
        notes: parsed.notes ?? [],
        api_keys: parsed.api_keys ?? [],
        identity: parsed.identity ?? [],
        licenses: parsed.licenses ?? [],
      };
    } catch {
      return emptyData();
    }
  }, []);

  // ---- setup / unlock -----------------------------------------------------
  const setupPin = useCallback(
    async (pin: string) => {
      const salt = await randomHex(16);
      const key = deriveKey(pin, salt);
      keyRef.current = key;
      webSessionSetKey(key);

      await storage.secureSet(K_SALT, salt);
      await storage.secureSet(K_VERIFIER, sha256(key));

      const sample = buildSampleData();
      await persistData(sample);
      setData(sample);

      const nextSettings = {
        ...DEFAULT_SETTINGS,
        biometricEnabled: biometricAvailable,
      };
      await persistSettings(nextSettings);
      setSettings(nextSettings);
      if (biometricAvailable) {
        await storage.secureSet(K_BIOKEY, key);
      }

      setStatus("unlocked");
    },
    [biometricAvailable, persistData, persistSettings],
  );

  const finishUnlock = useCallback(
    async (key: string) => {
      keyRef.current = key;
      webSessionSetKey(key);
      const loaded = await loadData();
      setData(loaded);
      setStatus("unlocked");
    },
    [loadData],
  );

  const unlockWithPin = useCallback(
    async (pin: string): Promise<boolean> => {
      const salt = await storage.secureGet<string>(K_SALT, "");
      const verifier = await storage.secureGet<string>(K_VERIFIER, "");
      if (!salt || !verifier) return false;
      const key = deriveKey(pin, salt);
      if (sha256(key) !== verifier) return false;
      await finishUnlock(key);
      return true;
    },
    [finishUnlock],
  );

  const unlockWithBiometric = useCallback(async (): Promise<boolean> => {
    if (!settingsRef.current.biometricEnabled) return false;
    const stored = await storage.secureGet<string>(K_BIOKEY, "");
    if (!stored) return false;
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Unlock PersonalPocket",
      cancelLabel: "Use PIN",
      disableDeviceFallback: false,
    });
    if (!result.success) return false;
    await finishUnlock(stored);
    return true;
  }, [finishUnlock]);

  const lock = useCallback(() => {
    keyRef.current = null;
    webSessionSetKey(null);
    setData(null);
    setStatus((s) => (s === "unlocked" ? "locked" : s));
  }, []);

  // ---- CRUD ---------------------------------------------------------------
  const getRecord = useCallback(
    (category: Category, id: string) => data?.[category].find((r) => r.id === id),
    [data],
  );

  const upsertRecord = useCallback(
    async (category: Category, record: VaultRecord) => {
      if (!data) return;
      const now = new Date().toISOString();
      const list = data[category];
      const existing = list.findIndex((r) => r.id === record.id);
      let nextList: VaultRecord[];
      if (existing >= 0) {
        nextList = [...list];
        nextList[existing] = { ...record, updatedAt: now };
      } else {
        nextList = [{ ...record, id: record.id || genId(), createdAt: now, updatedAt: now }, ...list];
      }
      const next = { ...data, [category]: nextList };
      setData(next);
      await persistData(next);
    },
    [data, persistData],
  );

  const deleteRecord = useCallback(
    async (category: Category, id: string) => {
      if (!data) return;
      const next = { ...data, [category]: data[category].filter((r) => r.id !== id) };
      setData(next);
      await persistData(next);
    },
    [data, persistData],
  );

  // ---- settings -----------------------------------------------------------
  const updateSettings = useCallback(
    async (partial: Partial<VaultSettings>) => {
      const next = { ...settingsRef.current, ...partial };
      setSettings(next);
      await persistSettings(next);

      if (partial.biometricEnabled !== undefined && keyRef.current) {
        if (partial.biometricEnabled) {
          await storage.secureSet(K_BIOKEY, keyRef.current);
        } else {
          await storage.secureRemove(K_BIOKEY);
        }
      }
    },
    [persistSettings],
  );

  // ---- export -------------------------------------------------------------
  const exportVault = useCallback(async (): Promise<{ ok: boolean; message: string }> => {
    if (!keyRef.current || !data) return { ok: false, message: "Vault is locked." };
    try {
      // v2 carries the (non-secret) salt so the backup can be restored on another device
      // or after a PIN change, using the PIN that was active when it was made.
      const salt = await storage.secureGet<string>(K_SALT, "");
      const payload = {
        app: "PersonalPocket",
        format: "encrypted-backup-v2",
        exportedAt: new Date().toISOString(),
        note: "This backup is AES-encrypted with your PIN. Keep it private.",
        salt,
        cipher: encryptString(JSON.stringify(data), keyRef.current),
      };
      if (Platform.OS === "web") {
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `PersonalPocket-backup-${payload.exportedAt.slice(0, 10)}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        return { ok: true, message: "Encrypted backup downloaded." };
      }
      const uri = FileSystem.documentDirectory + "PersonalPocket-backup.json";
      await FileSystem.writeAsStringAsync(uri, JSON.stringify(payload, null, 2));
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, {
          mimeType: "application/json",
          dialogTitle: "Encrypted PersonalPocket Backup",
        });
      }
      return { ok: true, message: "Encrypted backup saved to your device." };
    } catch {
      return { ok: false, message: "Could not create backup." };
    }
  }, [data]);

  // ---- change PIN ---------------------------------------------------------
  const checkPin = useCallback(async (pin: string): Promise<boolean> => {
    const salt = (await storage.secureGet<string>(K_SALT, "")) ?? "";
    return Boolean(keyRef.current) && deriveKey(pin, salt) === keyRef.current;
  }, []);

  // Re-encrypts the vault under a new salt + PIN. If any write fails, the old
  // ciphertext, salt and verifier are put back so the old PIN keeps working.
  const changePin = useCallback(
    async (currentPin: string, nextPin: string): Promise<{ ok: boolean; message: string }> => {
      if (!keyRef.current || !data) return { ok: false, message: "Vault is locked." };
      const salt = await storage.secureGet<string>(K_SALT, "") ?? "";
      const oldKey = keyRef.current;
      if (deriveKey(currentPin, salt) !== oldKey) return { ok: false, message: "Current PIN is incorrect." };
      const oldCipher = await storage.getItem<string>(K_DATA, "") ?? "";
      const newSalt = await randomHex(16);
      const newKey = deriveKey(nextPin, newSalt);
      try {
        await storage.setItem(K_DATA, encryptString(JSON.stringify(data), newKey));
        await storage.secureSet(K_SALT, newSalt);
        await storage.secureSet(K_VERIFIER, sha256(newKey));
      } catch {
        await storage.setItem(K_DATA, oldCipher);
        await storage.secureSet(K_SALT, salt);
        await storage.secureSet(K_VERIFIER, sha256(oldKey));
        return { ok: false, message: "Could not change PIN. Your old PIN still works." };
      }
      keyRef.current = newKey;
      webSessionSetKey(newKey);
      if (settingsRef.current.biometricEnabled) await storage.secureSet(K_BIOKEY, newKey);
      return { ok: true, message: "PIN changed successfully." };
    },
    [data],
  );

  // ---- restore --------------------------------------------------------------
  // Merges an exported backup into the open vault: new records are added, and a
  // record already present is replaced only if the backup copy is newer.
  const restoreBackup = useCallback(
    async (backupText: string, pin: string): Promise<{ ok: boolean; message: string }> => {
      if (!keyRef.current || !data) return { ok: false, message: "Vault is locked." };
      let payload: any;
      try {
        payload = JSON.parse(backupText.trim());
      } catch {
        return { ok: false, message: "That isn't a PersonalPocket backup file." };
      }
      if (payload?.app !== "PersonalPocket" || typeof payload.cipher !== "string") {
        return { ok: false, message: "That isn't a PersonalPocket backup file." };
      }
      // v1 backups have no salt; they only open with this device's own salt.
      const salt = payload.salt || ((await storage.secureGet<string>(K_SALT, "")) ?? "");
      let restored: Partial<VaultData>;
      try {
        restored = JSON.parse(decryptString(payload.cipher, deriveKey(pin, salt)));
      } catch {
        return { ok: false, message: "Wrong PIN for this backup, or the file is damaged." };
      }
      const next = { ...data };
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
      setData(next);
      await persistData(next);
      return {
        ok: true,
        message: added + updated === 0 ? "Everything in this backup is already in your vault." : `Restored ${added} new and ${updated} updated item(s).`,
      };
    },
    [data, persistData],
  );

  // ---- permanent wipe -----------------------------------------------------
  const wipeAll = useCallback(async () => {
    await Promise.all([
      storage.secureRemove(K_SALT),
      storage.secureRemove(K_VERIFIER),
      storage.secureRemove(K_BIOKEY),
      storage.removeItem(K_DATA),
      storage.removeItem(K_SETTINGS),
    ]);
    keyRef.current = null;
    webSessionSetKey(null);
    setData(null);
    setSettings(DEFAULT_SETTINGS);
    setStatus("needs_setup");
  }, []);

  const value: VaultContextValue = {
    status,
    data,
    settings,
    biometricAvailable,
    setupPin,
    unlockWithPin,
    unlockWithBiometric,
    lock,
    getRecord,
    upsertRecord,
    deleteRecord,
    updateSettings,
    exportVault,
    checkPin,
    changePin,
    restoreBackup,
    wipeAll,
  };

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}

export function useVault(): VaultContextValue {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error("useVault must be used within VaultProvider");
  return ctx;
}
