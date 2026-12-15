import type { Step } from "../../domain/model";
export type Filters = { query: string; app: string; manual: boolean };
export type VisibleStep = { step: Step; index: number };
export const emptyFilters: Filters = { query: "", app: "", manual: false };
export function filterSteps(
  steps: readonly Step[],
  { query, app, manual }: Filters,
) {
  const term = query.trim().toLowerCase();
  const visible: VisibleStep[] = [];
  for (const [index, step] of steps.entries()) {
    if (
      (!app || step.app === app) &&
      (!manual || step.manual) &&
      step.name.toLowerCase().includes(term)
    )
      visible.push({ step, index });
  }
  return visible;
}
