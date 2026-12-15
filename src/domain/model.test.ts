import { it, expect } from "vitest";
import {
  demo,
  variantIndex,
  moveById,
  move,
  variants,
  time,
  total,
  valid,
} from "./model";
const steps = demo[0].steps;
it("counts ordered paths independently of timing", () =>
  expect(variants(demo).map((g) => g.length)).toEqual([15, 6, 3]));
it("preserves repeats and order", () => {
  const run = demo[0];
  expect(
    variants([
      run,
      { ...run, steps: move(steps, 0, 1) },
      { ...run, steps: [...steps, steps[0]] },
    ]),
  ).toHaveLength(3);
});
it("moves without mutating input", () => {
  expect(move(steps, 0, 1)[1]).toBe(steps[0]);
  expect(steps[0].app).toBe("Outlook");
  expect(move(steps, 0, -1)).toBe(steps);
});
it("adds seconds before formatting", () =>
  expect(time(total(steps))).toBe("3m 14s"));
it.each([0, 1.5, Infinity, 3601])("rejects invalid duration %s", (seconds) =>
  expect(valid({ ...steps[0], seconds })).toBe(false),
);
it("looks up variant stats by case ID even for a cloned case", () => {
  const copy = structuredClone(demo[1]);
  const { byId, variantCount } = variantIndex(demo);
  expect(variantCount).toBe(3);
  expect(byId.get(copy.id)).toEqual({ rank: 2, frequency: 6 });
});
it("moves the requested ID after its original position changes", () => {
  const reordered = move(steps, 1, 1);
  const moved = moveById(reordered, steps[1].id, 1);
  expect(moved[3]).toBe(steps[1]);
  expect(moved[1]).toBe(steps[2]);
  expect(moveById(moved, "deleted", 1)).toBe(moved);
});
