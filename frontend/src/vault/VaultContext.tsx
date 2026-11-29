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
import { AppState, Platform } from "react-native";

import { createPinCredentials, isKeyValid, keyForPin } from "@/src/services/auth";
import { deriveKey } from "@/src/services/crypto";
import {
  buildBackup,
  DEFAULT_SETTINGS,
  isIdleExpired,
  mergeVaults,
  normalizeSettings,
  openBackup,
  openVault,
  parseBackup,
  restoreMessage,
  sealVault,
  STORAGE_KEYS,
} from "@/src/services/database";
import { storage } from "@/src/services/storage";
import { setThemePreference } from "@/src/theme";
import type { ActionResult, VaultSettings, VaultStatus } from "@/src/types";
import { genId } from "@/src/utils/helpers";
import {
  addCustomCategory,
  buildSampleData,
  CategoryId,
  recordsOf,
  removeCustomCategory,
  VaultData,
  VaultRecord,
  withRecords,
} from "@/src/vault/schema";

export type { VaultSettings, VaultStatus };

const {
  salt: K_SALT,
  verifier: K_VERIFIER,
  biometricKey: K_BIOKEY,
  data: K_DATA,
  settings: K_SETTINGS,
  webSession: K_WEB_SESSION,
  webLastActive: K_WEB_LAST_ACTIVE,
} = STORAGE_KEYS;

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
    else {
      window.sessionStorage.removeItem(K_WEB_SESSION);
      window.sessionStorage.removeItem(K_WEB_LAST_ACTIVE);
    }
  } catch {
    /* ignore (private browsing, storage disabled, etc.) */
  }
}
// Last activity time, so a refresh after the auto-lock time doesn't reopen the vault.
function webSessionGetLastActive(): number {
  if (Platform.OS !== "web" || typeof window === "undefined") return 0;
  try {
    return Number(window.sessionStorage.getItem(K_WEB_LAST_ACTIVE)) || 0;
  } catch {
    return 0;
  }
}
function webSessionSetLastActive(t: number) {
  if (Platform.OS !== "web" || typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(K_WEB_LAST_ACTIVE, String(t));
  } catch {
    /* ignore */
  }
}

export type BiometricStatus = "checking" | "available" | "not-enrolled" | "no-hardware" | "unsupported";

async function readBiometricStatus(): Promise<BiometricStatus> {
  if (Platform.OS === "web") return "unsupported";
  const [hasHardware, enrolled] = await Promise.all([
    LocalAuthentication.hasHardwareAsync().catch(() => false),
    LocalAuthentication.isEnrolledAsync().catch(() => false),
  ]);
  return !hasHardware ? "no-hardware" : !enrolled ? "not-enrolled" : "available";
}

interface VaultContextValue {
  status: VaultStatus;
  data: VaultData | null;
  settings: VaultSettings;
  biometricAvailable: boolean;
  /** Why biometrics are or aren't usable, for the Settings row. */
  biometricStatus: BiometricStatus;
  /** Re-checks the sensor/enrolment (e.g. after the user adds a fingerprint). */
  refreshBiometrics: () => Promise<BiometricStatus>;
  /** Turns biometric unlock on (after a successful fingerprint/face check) or off. */
  setBiometricUnlock: (on: boolean) => Promise<ActionResult>;
  setupPin: (pin: string) => Promise<void>;
  unlockWithPin: (pin: string) => Promise<boolean>;
  unlockWithBiometric: () => Promise<boolean>;
  lock: () => void;
  /** Call on user activity; resets the auto-lock timer. */
  markActive: () => void;
  getRecord: (category: CategoryId, id: string) => VaultRecord | undefined;
  upsertRecord: (category: CategoryId, record: VaultRecord) => Promise<void>;
  deleteRecord: (category: CategoryId, id: string) => Promise<void>;
  /** Creates a user category; returns its id on success. */
  addCategory: (input: { title: string; icon: string; tint: string }) => Promise<ActionResult & { id?: string }>;
  /** Deletes a user category and all its items. */
  deleteCategory: (id: CategoryId) => Promise<void>;
  updateSettings: (partial: Partial<VaultSettings>) => Promise<void>;
  exportVault: () => Promise<ActionResult>;
  checkPin: (pin: string) => Promise<boolean>;
  changePin: (currentPin: string, nextPin: string) => Promise<ActionResult>;
  restoreBackup: (backupText: string, pin: string) => Promise<ActionResult>;
  wipeAll: () => Promise<void>;
}

const VaultContext = createContext<VaultContextValue | null>(null);

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<VaultStatus>("loading");
  const [data, setData] = useState<VaultData | null>(null);
  const [settings, setSettings] = useState<VaultSettings>(DEFAULT_SETTINGS);
  const [biometricStatus, setBiometricStatus] = useState<BiometricStatus>("checking");
  const biometricAvailable = biometricStatus === "available";

  const keyRef = useRef<string | null>(null);
  const settingsRef = useRef<VaultSettings>(DEFAULT_SETTINGS);
  settingsRef.current = settings;

  // ---- bootstrap ---------------------------------------------------------
  useEffect(() => {
    (async () => {
      setBiometricStatus(await readBiometricStatus());

      const savedSettings = await storage.getItem<string>(K_SETTINGS, "");
      const loadedSettings = normalizeSettings(savedSettings);
      setSettings(loadedSettings);

      const salt = await storage.secureGet<string>(K_SALT, "");
      if (!salt) {
        setStatus("needs_setup");
        return;
      }

      const sessionKey = webSessionGetKey();
      if (sessionKey && isIdleExpired(webSessionGetLastActive(), Date.now(), loadedSettings.autoLockMinutes)) {
        webSessionSetKey(null); // idle past the auto-lock time before this refresh
      } else if (sessionKey) {
        const verifier = (await storage.secureGet<string>(K_VERIFIER, "")) ?? "";
        if (isKeyValid(sessionKey, verifier)) {
          await finishUnlock(sessionKey);
          return;
        }
        webSessionSetKey(null); // stale/invalid — don't trust it
      }
      setStatus("locked");
    })();
  }, []);

  // ---- theme ------------------------------------------------------------------
  useEffect(() => {
    setThemePreference(settings.theme);
  }, [settings.theme]);

  // ---- session timeout (auto-lock) ---------------------------------------------
  const lastActiveRef = useRef(0); // set by markActive() when the vault unlocks
  const lastWriteRef = useRef(0);
  const markActive = useCallback(() => {
    const now = Date.now();
    lastActiveRef.current = now;
    if (now - lastWriteRef.current > 5_000) {
      lastWriteRef.current = now;
      webSessionSetLastActive(now);
    }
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
    await storage.setItem(K_DATA, sealVault(next, keyRef.current));
  }, []);

  const persistSettings = useCallback(async (next: VaultSettings) => {
    await storage.setItem(K_SETTINGS, JSON.stringify(next));
  }, []);

  const loadData = useCallback(async (): Promise<VaultData> => {
    const cipher = await storage.getItem<string>(K_DATA, "");
    return openVault(cipher, keyRef.current ?? "");
  }, []);

  // ---- setup / unlock -----------------------------------------------------
  const setupPin = useCallback(
    async (pin: string) => {
      const { salt, key, verifier } = await createPinCredentials(pin);
      keyRef.current = key;

      // Save the vault before the PIN: if encryption or storage fails, no half-created vault is left
      // behind (the app stays on setup instead of asking for a PIN that opens nothing).
      const sample = buildSampleData();
      try {
        await persistData(sample);
        await storage.secureSet(K_SALT, salt);
        await storage.secureSet(K_VERIFIER, verifier);
      } catch (e) {
        keyRef.current = null;
        await storage.secureRemove(K_SALT).catch(() => {});
        await storage.secureRemove(K_VERIFIER).catch(() => {});
        throw e;
      }
      webSessionSetKey(key);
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
      const salt = (await storage.secureGet<string>(K_SALT, "")) ?? "";
      const verifier = (await storage.secureGet<string>(K_VERIFIER, "")) ?? "";
      const key = keyForPin(pin, salt, verifier);
      if (!key) return false;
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
    // A stale key (e.g. from before a reset) must not unlock anything.
    const verifier = (await storage.secureGet<string>(K_VERIFIER, "")) ?? "";
    if (!isKeyValid(stored, verifier)) {
      await storage.secureRemove(K_BIOKEY);
      return false;
    }
    await finishUnlock(stored);
    return true;
  }, [finishUnlock]);

  const refreshBiometrics = useCallback(async () => {
    const next = await readBiometricStatus();
    setBiometricStatus(next);
    return next;
  }, []);

  // Fingerprints can be added in the phone's settings while the app is open.
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => s === "active" && refreshBiometrics());
    return () => sub.remove();
  }, [refreshBiometrics]);

  const lock = useCallback(() => {
    keyRef.current = null;
    webSessionSetKey(null);
    setData(null);
    setStatus((s) => (s === "unlocked" ? "locked" : s));
  }, []);

  // Locks after `autoLockMinutes` without activity. Native timers pause in the background,
  // so the check also runs when the app returns to the foreground.
  useEffect(() => {
    if (status !== "unlocked") return;
    markActive();
    const minutes = settings.autoLockMinutes;
    const check = () => {
      if (isIdleExpired(lastActiveRef.current, Date.now(), minutes)) lock();
    };
    const timer = setInterval(check, 5_000);
    const appState = AppState.addEventListener("change", (s) => s === "active" && check());
    const events = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;
    const onWeb = Platform.OS === "web" && typeof window !== "undefined";
    if (onWeb) {
      events.forEach((e) => window.addEventListener(e, markActive, { passive: true, capture: true }));
      document.addEventListener("visibilitychange", check);
    }
    return () => {
      clearInterval(timer);
      appState.remove();
      if (onWeb) {
        events.forEach((e) => window.removeEventListener(e, markActive, { capture: true }));
        document.removeEventListener("visibilitychange", check);
      }
    };
  }, [status, settings.autoLockMinutes, lock, markActive]);

  // ---- CRUD ---------------------------------------------------------------
  const getRecord = useCallback(
    (category: CategoryId, id: string) => recordsOf(data, category).find((r) => r.id === id),
    [data],
  );

  const upsertRecord = useCallback(
    async (category: CategoryId, record: VaultRecord) => {
      if (!data) return;
      const now = new Date().toISOString();
      const list = recordsOf(data, category);
      const existing = list.findIndex((r) => r.id === record.id);
      let nextList: VaultRecord[];
      if (existing >= 0) {
        nextList = [...list];
        nextList[existing] = { ...record, updatedAt: now };
      } else {
        nextList = [{ ...record, id: record.id || genId(), createdAt: now, updatedAt: now }, ...list];
      }
      const next = withRecords(data, category, nextList);
      setData(next);
      await persistData(next);
    },
    [data, persistData],
  );

  const deleteRecord = useCallback(
    async (category: CategoryId, id: string) => {
      if (!data) return;
      const next = withRecords(data, category, recordsOf(data, category).filter((r) => r.id !== id));
      setData(next);
      await persistData(next);
    },
    [data, persistData],
  );

  const addCategory = useCallback(
    async (input: { title: string; icon: string; tint: string }): Promise<ActionResult & { id?: string }> => {
      if (!data) return { ok: false, message: "Vault is locked." };
      const res = addCustomCategory(data, input);
      if (!res.ok) return res;
      setData(res.data);
      await persistData(res.data);
      return { ok: true, message: "Category added", id: res.id };
    },
    [data, persistData],
  );

  const deleteCategory = useCallback(
    async (id: CategoryId) => {
      if (!data) return;
      const next = removeCustomCategory(data, id);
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

  const setBiometricUnlock = useCallback(
    async (on: boolean): Promise<ActionResult> => {
      if (!on) {
        await updateSettings({ biometricEnabled: false });
        return { ok: true, message: "Fingerprint unlock turned off" };
      }
      const status = await refreshBiometrics();
      if (status === "unsupported") return { ok: false, message: "Fingerprint unlock works in the phone app, not in the browser." };
      if (status === "no-hardware") return { ok: false, message: "This device has no fingerprint or face sensor." };
      if (status === "not-enrolled") return { ok: false, message: "Add a fingerprint in your phone's Settings first, then try again." };
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Confirm to enable fingerprint unlock",
        cancelLabel: "Cancel",
      });
      if (!result.success) return { ok: false, message: "Fingerprint not confirmed. Unlock stays PIN-only." };
      await updateSettings({ biometricEnabled: true });
      return { ok: true, message: "Fingerprint unlock is on" };
    },
    [refreshBiometrics, updateSettings],
  );

  // ---- export -------------------------------------------------------------
  const exportVault = useCallback(async (): Promise<ActionResult> => {
    if (!keyRef.current || !data) return { ok: false, message: "Vault is locked." };
    try {
      // v2 carries the (non-secret) salt so the backup can be restored on another device
      // or after a PIN change, using the PIN that was active when it was made.
      const salt = (await storage.secureGet<string>(K_SALT, "")) ?? "";
      const payload = buildBackup(data, keyRef.current, salt);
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
    async (currentPin: string, nextPin: string): Promise<ActionResult> => {
      if (!keyRef.current || !data) return { ok: false, message: "Vault is locked." };
      const salt = await storage.secureGet<string>(K_SALT, "") ?? "";
      const oldKey = keyRef.current;
      if (deriveKey(currentPin, salt) !== oldKey) return { ok: false, message: "Current PIN is incorrect." };
      const oldCipher = await storage.getItem<string>(K_DATA, "") ?? "";
      const oldVerifier = (await storage.secureGet<string>(K_VERIFIER, "")) ?? "";
      const { salt: newSalt, key: newKey, verifier: newVerifier } = await createPinCredentials(nextPin);
      try {
        await storage.setItem(K_DATA, sealVault(data, newKey));
        await storage.secureSet(K_SALT, newSalt);
        await storage.secureSet(K_VERIFIER, newVerifier);
      } catch {
        await storage.setItem(K_DATA, oldCipher);
        await storage.secureSet(K_SALT, salt);
        await storage.secureSet(K_VERIFIER, oldVerifier);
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
    async (backupText: string, pin: string): Promise<ActionResult> => {
      if (!keyRef.current || !data) return { ok: false, message: "Vault is locked." };
      const backup = parseBackup(backupText);
      if (!backup) return { ok: false, message: "That isn't a PersonalPocket backup file." };
      const deviceSalt = (await storage.secureGet<string>(K_SALT, "")) ?? "";
      const restored = openBackup(backup, pin, deviceSalt);
      if (!restored) return { ok: false, message: "Wrong PIN for this backup, or the file is damaged." };
      const { next, added, updated } = mergeVaults(data, restored);
      setData(next);
      await persistData(next);
      return { ok: true, message: restoreMessage(added, updated) };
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
    biometricStatus,
    refreshBiometrics,
    setBiometricUnlock,
    setupPin,
    unlockWithPin,
    unlockWithBiometric,
    lock,
    markActive,
    getRecord,
    upsertRecord,
    deleteRecord,
    addCategory,
    deleteCategory,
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

