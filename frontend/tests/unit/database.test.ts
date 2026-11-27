import assert from "node:assert/strict";
import { test } from "node:test";

import { deriveKey } from "@/src/services/crypto";
import { buildBackup, mergeVaults, normalizeVault, openBackup, openVault, parseBackup, restoreMessage, sealVault } from "@/src/services/database";
import { emptyData } from "@/src/vault/schema";

const SALT = "00112233445566778899aabbccddeeff";
const KEY = deriveKey("123456", SALT);
const rec = (id: string, updatedAt: string, extra = {}) => ({ id, createdAt: "2026-01-01T00:00:00Z", updatedAt, ...extra });

test("normalizeVault fills every category and drops junk", () => {
  const v = normalizeVault({ credentials: [rec("a", "2026-01-01")], notes: "oops" as any });
  assert.deepEqual(Object.keys(v), Object.keys(emptyData()));
  assert.equal(v.credentials.length, 1);
  assert.deepEqual(v.notes, []);
});

test("sealVault/openVault round-trip; a wrong key or empty store opens empty", () => {
  const data = { ...emptyData(), notes: [rec("n1", "2026-01-01", { title: "wifi" })] };
  const sealed = sealVault(data, KEY);
  assert.ok(!sealed.includes("wifi"));
  assert.deepEqual(openVault(sealed, KEY), data);
  assert.deepEqual(openVault(sealed, deriveKey("000000", SALT)), emptyData());
  assert.deepEqual(openVault("", KEY), emptyData());
});

test("a backup opens with its PIN on any device, and not with another PIN", () => {
  const data = { ...emptyData(), credentials: [rec("c1", "2026-01-01", { password: "s3cret" })] };
  const text = JSON.stringify(buildBackup(data, KEY, SALT, new Date("2026-11-28T00:00:00Z")));
  assert.ok(!text.includes("s3cret"));
  const backup = parseBackup(text)!;
  assert.equal(backup.format, "encrypted-backup-v2");
  assert.equal(backup.exportedAt, "2026-11-28T00:00:00.000Z");
  assert.deepEqual(openBackup(backup, "123456", "some-other-device-salt"), data);
  assert.equal(openBackup(backup, "654321", "x"), null);
});

test("a v1 backup (no salt) opens with this device's salt", () => {
  const { salt, ...v1 } = buildBackup(emptyData(), KEY, SALT);
  assert.ok(salt);
  assert.deepEqual(openBackup({ ...v1, format: "encrypted-backup-v1" }, "123456", SALT), emptyData());
});

test("parseBackup rejects files that aren't PersonalPocket backups", () => {
  assert.equal(parseBackup("not json"), null);
  assert.equal(parseBackup(JSON.stringify({ app: "Other", cipher: "x" })), null);
  assert.equal(parseBackup(JSON.stringify({ app: "PersonalPocket" })), null);
});

test("mergeVaults adds missing records and replaces only older ones", () => {
  const current = { ...emptyData(), notes: [rec("same", "2026-05-01", { v: "mine" }), rec("older", "2026-01-01", { v: "old" })] };
  const restored = {
    notes: [
      rec("same", "2026-04-01", { v: "backup-older" }), // backup is older → keep mine
      rec("older", "2026-06-01", { v: "backup-newer" }), // backup is newer → replace
      rec("new", "2026-02-01", { v: "added" }),
      { createdAt: "x", updatedAt: "y" } as any, // no id → ignored
    ],
  };
  const { next, added, updated } = mergeVaults(current, restored);
  assert.equal(added, 1);
  assert.equal(updated, 1);
  assert.deepEqual(next.notes.map((r) => [r.id, r.v]), [["same", "mine"], ["older", "backup-newer"], ["new", "added"]]);
  assert.equal(current.notes[1].v, "old", "input vault is not mutated");
});

test("restoreMessage says when nothing changed", () => {
  assert.equal(restoreMessage(0, 0), "Everything in this backup is already in your vault.");
  assert.equal(restoreMessage(2, 1), "Restored 2 new and 1 updated item(s).");
});
