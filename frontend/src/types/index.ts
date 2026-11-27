// Shared app types. Record/category types live with their schema and are re-exported here.
export type {
  Category,
  CustomField,
  FieldDef,
  FieldType,
  RecordSummary,
  SubtypeDef,
  VaultData,
  VaultRecord,
} from "../vault/schema";

export type VaultStatus = "loading" | "needs_setup" | "locked" | "unlocked";

export type ThemePreference = "system" | "light" | "dark";

export interface VaultSettings {
  biometricEnabled: boolean;
  screenshotProtection: boolean;
  /** Lock after this many minutes without any tap, scroll or key press. */
  autoLockMinutes: number;
  theme: ThemePreference;
}

/** Result of a user action that can fail with a message to show. */
export interface ActionResult {
  ok: boolean;
  message: string;
}

/** An exported backup file (format v2 carries the salt; v1 did not). */
export interface BackupFile {
  app: "PersonalPocket";
  format: "encrypted-backup-v2" | "encrypted-backup-v1";
  exportedAt: string;
  note?: string;
  salt?: string;
  cipher: string;
}
