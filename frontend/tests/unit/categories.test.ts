import assert from "node:assert/strict";
import { test } from "node:test";

import { deriveKey } from "@/src/services/crypto";
import { mergeVaults, normalizeVault, openVault, sealVault } from "@/src/services/database";
import { allRecords, favoriteRecords } from "@/src/utils/helpers";
import {
  addCustomCategory,
  ALL_CATEGORIES,
  categoryMeta,
  emptyData,
  getFields,
  getSummary,
  listCategories,
  recordsOf,
  removeCategory,
  requiredKey,
  subtypesOf,
  withRecords,
} from "@/src/vault/schema";

const rec = (id: string, updatedAt: string, extra = {}) => ({ id, createdAt: updatedAt, updatedAt, ...extra });

function withCategory(title = "Insurance") {
  const res = addCustomCategory(emptyData(), { title, icon: "medkit-outline", tint: "#DC2626" });
  assert.ok(res.ok);
  return res;
}

test("adding a category lists it after the built-ins with its own name, icon and colour", () => {
  const { data, id } = withCategory();
  assert.match(id, /^c_/);
  assert.deepEqual(listCategories(data), [...ALL_CATEGORIES, id]);
  assert.deepEqual(categoryMeta(data, id), { title: "Insurance", singular: "Item", icon: "medkit-outline", tint: "#DC2626" });
});

test("category names are trimmed, required, length-limited and unique (built-ins included)", () => {
  const { data } = withCategory("  Insurance   Docs ");
  assert.equal(data.customCategories![0].title, "Insurance Docs");
  const bad = (title: string) => addCustomCategory(data, { title, icon: "folder-outline", tint: "#2563EB" });
  assert.equal(bad("   ").ok, false);
  assert.equal(bad("x".repeat(31)).ok, false);
  assert.equal(bad("insurance docs").ok, false, "duplicate custom name");
  assert.equal(bad("BANKING").ok, false, "clashes with a built-in");
});

test("custom categories use generic fields and summaries, never a built-in's", () => {
  const { id } = withCategory();
  assert.deepEqual(getFields(id).map((f) => f.key), ["title", "username", "password", "website", "notes"]);
  assert.equal(requiredKey(id), "title");
  assert.deepEqual(subtypesOf(id), []);
  assert.deepEqual(getSummary(id, rec("r", "x", { title: "Health plan", username: "M-1" }) as any), { title: "Health plan", subtitle: "M-1" });
});

test("records in a custom category show up everywhere records are listed", () => {
  const { data, id } = withCategory();
  const next = withRecords(data, id, [rec("r1", "2026-05-01", { title: "Car", favorite: true }) as any]);
  assert.equal(recordsOf(next, id).length, 1);
  assert.deepEqual(allRecords(next).map((i) => [i.category, i.record.id]), [[id, "r1"]]);
  assert.equal(favoriteRecords(next).length, 1);
  assert.equal(recordsOf(data, id).length, 0, "input not mutated");
});

test("deleting a custom category removes it and its items", () => {
  const { data, id } = withCategory();
  const filled = withRecords(data, id, [rec("r1", "x") as any]);
  const gone = removeCategory(filled, id);
  assert.deepEqual(listCategories(gone), ALL_CATEGORIES);
  assert.equal(recordsOf(gone, id).length, 0);
});

test("deleting a built-in empties and hides it; re-adding it by name brings it back", () => {
  const filled = withRecords(emptyData(), "banking", [rec("r1", "x") as any]);
  const gone = removeCategory(filled, "banking");
  assert.ok(!listCategories(gone).includes("banking"));
  assert.equal(allRecords(gone).length, 0);
  assert.ok(!listCategories(normalizeVault(gone)).includes("banking"), "survives reopen");
  const back = addCustomCategory(gone, { title: "banking", icon: "x", tint: "#000" });
  assert.ok(back.ok);
  assert.equal(back.id, "banking");
  assert.ok(listCategories(back.data).includes("banking"));
  // A restored backup with items for a deleted built-in shows it again.
  assert.ok(listCategories(mergeVaults(gone, filled).next).includes("banking"));
});

test("custom categories survive saving and reopening the encrypted vault", () => {
  const key = deriveKey("123456", "00112233445566778899aabbccddeeff");
  const { data, id } = withCategory();
  const filled = withRecords(data, id, [rec("r1", "x", { title: "Policy" }) as any]);
  const reopened = openVault(sealVault(filled, key), key);
  assert.equal(categoryMeta(reopened, id).title, "Insurance");
  assert.equal(recordsOf(reopened, id)[0].title, "Policy");
});

test("normalizeVault drops malformed categories and orphan records", () => {
  const v = normalizeVault({
    customCategories: [{ id: "c_ok", title: "Ok", icon: "folder-outline", tint: "#000", createdAt: "x" }, { nope: true } as any],
    customRecords: { c_ok: [rec("a", "x") as any], c_orphan: [rec("b", "x") as any] },
  });
  assert.deepEqual(v.customCategories!.map((c) => c.id), ["c_ok"]);
  assert.deepEqual(Object.keys(v.customRecords!), ["c_ok"]);
});

test("restoring a backup brings back custom categories and merges their items", () => {
  const { data, id } = withCategory();
  const backup = withRecords(data, id, [rec("r1", "2026-06-01", { title: "new" }) as any, rec("r2", "2026-01-01") as any]);
  const current = withRecords(data, id, [rec("r1", "2026-05-01", { title: "old" }) as any]);
  const { next, added, updated } = mergeVaults(current, backup);
  assert.equal(added, 1);
  assert.equal(updated, 1);
  assert.equal(recordsOf(next, id).find((r) => r.id === "r1")!.title, "new");
  // a device that never had the category gets it from the backup
  const fresh = mergeVaults(emptyData(), backup);
  assert.equal(categoryMeta(fresh.next, id).title, "Insurance");
  assert.equal(fresh.added, 2);
});
