export const apps = ["Outlook", "Excel", "SAP", "Acrobat"] as const;
export type Step = {
  id: string;
  name: string;
  app: (typeof apps)[number];
  seconds: number;
  manual: boolean;
};
export type Run = { id: string; steps: Step[] };
const catalog: Omit<Step, "id">[] = [
  { name: "Open invoice email", app: "Outlook", seconds: 12, manual: true },
  {
    name: "Extract invoice details",
    app: "Acrobat",
    seconds: 48,
    manual: true,
  },
  { name: "Look up purchase order", app: "SAP", seconds: 26, manual: true },
  { name: "Match line items", app: "Excel", seconds: 82, manual: true },
  { name: "Post invoice", app: "SAP", seconds: 18, manual: false },
  { name: "Send confirmation", app: "Outlook", seconds: 8, manual: false },
  { name: "Request correction", app: "Outlook", seconds: 65, manual: true },
  { name: "Verify supplier", app: "SAP", seconds: 35, manual: true },
];
const paths = [
  [0, 1, 2, 3, 4, 5],
  [0, 1, 2, 3, 6, 1, 2, 3, 4, 5],
  [0, 1, 7, 2, 3, 4, 5],
];
export const demo: Run[] = Array.from({ length: 24 }, (_, i) => ({
  id: "INV-" + (1048 - i),
  steps: paths[i % 4 === 1 ? 1 : i % 8 === 3 ? 2 : 0].map((k, j) => ({
    ...catalog[k],
    id: i + "-" + j,
    seconds: catalog[k].seconds + ((i * j) % 9),
  })),
}));
export const total = (steps: Step[]) =>
  steps.reduce((n, s) => n + s.seconds, 0);
export const time = (n: number) =>
  n < 60 ? n + "s" : Math.floor(n / 60) + "m " + (n % 60) + "s";
export function variants(runs: Run[]) {
  const groups = new Map<string, Run[]>();
  for (const run of runs) {
    const key = JSON.stringify(
      run.steps.map((s) => [s.app, s.name.trim().toLowerCase()]),
    );
    const group = groups.get(key) ?? [];
    group.push(run);
    groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) => b.length - a.length);
}
export function move(steps: Step[], index: number, delta: number) {
  const target = index + delta;
  if (!steps[index] || !steps[target]) return steps;
  const copy = steps.slice();
  copy.splice(target, 0, ...copy.splice(index, 1));
  return copy;
}
export function valid(s: Step) {
  return (
    !!s.name.trim() &&
    Number.isInteger(s.seconds) &&
    s.seconds >= 1 &&
    s.seconds <= 3600
  );
}

export function variantIndex(runs: Run[]) {
  const groups = variants(runs);
  const byId = new Map<string, { rank: number; frequency: number }>();
  groups.forEach((group, i) => {
    const stats = { rank: i + 1, frequency: group.length };
    for (const run of group) byId.set(run.id, stats);
  });
  return { byId, variantCount: groups.length };
}

export function moveById(steps: Step[], id: string, direction: -1 | 1) {
  const index = steps.findIndex((step) => step.id === id);
  return index === -1 ? steps : move(steps, index, direction);
}
