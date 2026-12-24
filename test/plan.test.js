import test from "node:test";
import assert from "node:assert/strict";
import { plan, cents } from "../src/plan.js";
const bills = [
  { date: "08", amount: 72000 },
  { date: "10", amount: 12000 },
];
test("later bill determines advance, first breach determines date", () => {
  const result = plan(53000, 120000, "14", bills);
  assert.deepEqual(
    result.rows.map((r) => [r.late, r.split]),
    [
      [-19000, 12000],
      [-31000, 0],
    ],
  );
  assert.deepEqual(
    [result.deadline, result.early, result.remainder],
    ["08", 31000, 89000],
  );
});
test("unordered obligations and a tiny deficit", () => {
  const result = plan(13999, 90000, "20", [
    { amount: 16000, date: "19" },
    { amount: 14000, date: "16" },
  ]);
  assert.equal(result.deadline, "16");
  assert.equal(result.early, 16001);
});
test("impossible, covered and same-day settlement", () => {
  assert.equal(plan(53000, 10000, "14", bills).residual, 21000);
  assert.equal(plan(84000, 120000, "14", bills).early, 0);
  assert.equal(plan(53000, 120000, "08", [bills[0]]).early, 0);
});
test("decimal amounts", () => {
  assert.equal(cents("0.01"), 1);
  assert.equal(cents("83.1"), 8310);
  for (const bad of ["1.005", "-1", "", "1e3", "NaN", "1000000000"])
    assert.equal(cents(bad), null);
});
