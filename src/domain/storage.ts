import { apps, demo, valid, type Run } from "./model";
export const key = "traceview.v1";
export function load(): Run[] {
  try {
    const runs: Run[] = JSON.parse(localStorage.getItem(key) ?? "null");
    if (
      Array.isArray(runs) &&
      runs.length === demo.length &&
      runs.every(
        (r, i) =>
          r.id === demo[i].id &&
          Array.isArray(r.steps) &&
          r.steps.length > 0 &&
          new Set(r.steps.map((s) => s.id)).size === r.steps.length &&
          r.steps.every(
            (s) =>
              typeof s.id === "string" &&
              typeof s.manual === "boolean" &&
              apps.includes(s.app) &&
              valid(s),
          ),
      )
    )
      return runs;
  } catch {
    /* Storage may be blocked or malformed. */
  }
  return demo;
}
