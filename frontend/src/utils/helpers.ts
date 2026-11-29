// Small data helpers shared by screens and the vault. No React Native imports — keep them Node-testable.
import { listCategories, recordsOf, type CategoryId, type VaultData, type VaultRecord } from "../vault/schema";

export { genId } from "./id";

export interface VaultItem {
  category: CategoryId;
  record: VaultRecord;
}


/** Every record in the vault, newest change first. */
export function allRecords(data: VaultData | null | undefined): VaultItem[] {
  if (!data) return [];
  const out: VaultItem[] = [];
  for (const category of listCategories(data)) for (const record of recordsOf(data, category)) out.push({ category, record });
  return out.sort((a, b) => (b.record.updatedAt ?? "").localeCompare(a.record.updatedAt ?? ""));
}

/** Favourite records, in category order. */
export function favoriteRecords(data: VaultData | null | undefined): VaultItem[] {
  if (!data) return [];
  return listCategories(data).flatMap((category) => recordsOf(data, category).filter((r) => r.favorite).map((record) => ({ category, record })));
}
