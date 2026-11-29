import assert from "node:assert/strict";
import { test } from "node:test";

import { allRecords, favoriteRecords, genId } from "@/src/utils/helpers";
import { emptyData } from "@/src/vault/schema";

const rec = (id: string, updatedAt: string, favorite = false) => ({ id, createdAt: updatedAt, updatedAt, favorite });

test("genId returns unique ids", () => {
  assert.equal(new Set(Array.from({ length: 1000 }, genId)).size, 1000);
});

test("allRecords lists every category, newest first", () => {
  const data = { ...emptyData(), notes: [rec("n", "2026-03-01")], credentials: [rec("c", "2026-05-01")], loans: [rec("l", "2026-01-01")] };
  assert.deepEqual(allRecords(data).map((i) => [i.category, i.record.id]), [["credentials", "c"], ["notes", "n"], ["loans", "l"]]);
  assert.deepEqual(allRecords(null), []);
});

test("favoriteRecords keeps only favourites", () => {
  const data = { ...emptyData(), notes: [rec("a", "2026-01-01", true), rec("b", "2026-01-01")] };
  assert.deepEqual(favoriteRecords(data).map((i) => i.record.id), ["a"]);
});

import { getSummary } from "@/src/vault/schema";

test("list summaries read grouped amounts (1,50,000 is not ₹1)", () => {
  const rec = { id: "b", createdAt: "x", updatedAt: "x", subtype: "account", bankName: "Demo Bank", balance: "1,50,000" };
  assert.equal(getSummary("banking", rec as any).amount, 150000);
});
