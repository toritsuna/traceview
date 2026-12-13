import { it, expect } from "vitest";
import { demo, move, variants, time, total, valid } from "./model";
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
