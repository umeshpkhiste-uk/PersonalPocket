// Builds an encrypted demo vault backup (the sample records new vaults start with),
// ready to load with Settings → Restore Backup. Usage: scripts/seed-db.sh [PIN] [output.json]
import { writeFileSync } from "node:fs";

import { createPinCredentials } from "../frontend/src/services/auth";
import { buildBackup } from "../frontend/src/services/database";
import { isValidPin } from "../frontend/src/utils/validators";
import { buildSampleData } from "../frontend/src/vault/schema";

const pin = process.argv[2] ?? "123456";
const out = process.argv[3] ?? "demo-backup.json";
if (!isValidPin(pin)) {
  console.error("PIN must be exactly 6 digits.");
  process.exit(1);
}

const data = buildSampleData();
const { salt, key } = await createPinCredentials(pin);
writeFileSync(out, JSON.stringify(buildBackup(data, key, salt), null, 2));
const count = Object.values(data).flat().length;
console.log(`Wrote ${out}: ${count} sample records, encrypted with PIN ${pin}. Load it with Settings → Restore Backup.`);
