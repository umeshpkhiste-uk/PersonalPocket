// Small data helpers shared by screens and the vault. No React Native imports — keep them Node-testable.
import type { Category, VaultData, VaultRecord } from "../vault/schema";

// Category order comes from the vault object itself (normalized in category order), so this file has no runtime import of schema.
const categoriesOf = (data: VaultData) => Object.keys(data) as Category[];

export interface VaultItem {
  category: Category;
  record: VaultRecord;
}

export function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

/** Every record in the vault, newest change first. */
export function allRecords(data: VaultData | null | undefined): VaultItem[] {
  if (!data) return [];
  const out: VaultItem[] = [];
  for (const category of categoriesOf(data)) for (const record of data[category] ?? []) out.push({ category, record });
  return out.sort((a, b) => (b.record.updatedAt ?? "").localeCompare(a.record.updatedAt ?? ""));
}

/** Favourite records, in category order. */
export function favoriteRecords(data: VaultData | null | undefined): VaultItem[] {
  if (!data) return [];
  return categoriesOf(data).flatMap((category) => (data[category] ?? []).filter((r) => r.favorite).map((record) => ({ category, record })));
}
