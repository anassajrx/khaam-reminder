import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_CONFIG, plan, slotTimes, type Item } from "../lib/plan.ts";
import { clean } from "../lib/tts.ts";

test("same plan as autopilot/tests/test_flow.py", () => {
  const q = ["a", "b", "c", "d"].map((id, n) => ({ id, added_at: `2026-12-2${n}T00:00:00Z`, priority: 0 }) as unknown as Item);
  const o = { b: { priority: 5 }, c: { at: "2026-12-26T12:00" }, d: { removed_at: "2026-12-25T00:00:00Z" } };
  const p = plan(DEFAULT_CONFIG, q, o, [], new Date("2026-12-25T09:00:00Z"), 2).slice(0, 4).map((x) => [x.slot, x.id]);
  assert.deepEqual(p, [["2026-12-25T12:00", "b"], ["2026-12-25T20:00", "a"], ["2026-12-26T12:00", "c"], ["2026-12-26T20:00", null]]);
});

test("Morocco clock", () => {
  for (const [day, hour] of [["2026-07-01", 11], ["2026-12-25", 12], ["2027-06-01", 12]] as const)
    assert.equal(slotTimes(DEFAULT_CONFIG, new Date(day + "T00:00:00Z"), 1).find((s) => s.slot === day + "T12:00")!.at.getUTCHours(), hour);
});

test("ElevenLabs text, same as scripts/tts.py", () => {
  assert.equal(clean('[energetic] شوف: find-skills… "خطيرة" [whispers] بصح. 3.5 مليون؟'), "[energetic] شوف, find skills, خطيرة بصح, 3.5 مليون؟");
});
