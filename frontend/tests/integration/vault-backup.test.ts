// Full vault lifecycle using the same services VaultContext uses: setup → save → backup → change PIN → restore.
import assert from "node:assert/strict";
import { test } from "node:test";

import { createPinCredentials, keyForPin } from "@/src/services/auth";
import { buildBackup, mergeVaults, openBackup, openVault, parseBackup, sealVault } from "@/src/services/database";
import { buildSampleData } from "@/src/vault/schema";

test("a backup made before a PIN change restores deleted items afterwards", async () => {
  // setup with PIN A and sample data
  const a = await createPinCredentials("123456");
  let data = buildSampleData();
  let stored = sealVault(data, a.key);
  const total = Object.values(data).flat().length;
  assert.ok(total > 0);

  // unlock with PIN A
  const keyA = keyForPin("123456", a.salt, a.verifier)!;
  assert.deepEqual(openVault(stored, keyA), data);

  // export a backup under PIN A
  const backupText = JSON.stringify(buildBackup(data, keyA, a.salt));

  // change PIN to B (new salt), then delete a record
  const b = await createPinCredentials("246810");
  const deleted = data.credentials[0];
  data = { ...data, credentials: data.credentials.slice(1) };
  stored = sealVault(data, b.key);
  assert.equal(keyForPin("123456", b.salt, b.verifier), null, "old PIN no longer unlocks");

  // restore the old backup with the old PIN — this device's salt is now B's, the backup carries A's
  const restored = openBackup(parseBackup(backupText)!, "123456", b.salt);
  assert.ok(restored);
  const { next, added, updated } = mergeVaults(openVault(stored, b.key), restored);
  assert.equal(added, 1);
  assert.equal(updated, 0);
  assert.ok(next.credentials.some((r) => r.id === deleted.id));
  assert.equal(Object.values(next).flat().length, total);
});

test("the stored vault and the backup contain no readable record text", async () => {
  const c = await createPinCredentials("123456");
  const data = buildSampleData();
  const blob = sealVault(data, c.key) + JSON.stringify(buildBackup(data, c.key, c.salt));
  const sampleText = JSON.stringify(data).match(/"(?:title|site|name|username)":"([^"]{4,})"/g) ?? [];
  assert.ok(sampleText.length > 0);
  for (const kv of sampleText) assert.ok(!blob.includes(kv.split(":")[1].replace(/"/g, "")), kv);
});
