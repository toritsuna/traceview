// @vitest-environment jsdom
import { it, expect, vi, afterEach } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { demo, total } from "../../domain/model";
import { EventSequence } from "./EventSequence";
import { emptyFilters, filterSteps } from "./filters";

afterEach(cleanup);
const steps = demo[1].steps;
function setup(filters = emptyFilters) {
  const update = vi.fn();
  render(
    <EventSequence
      steps={steps}
      visible={filterSteps(steps, filters)}
      duration={total(steps)}
      filters={filters}
      onFilter={vi.fn()}
      update={update}
      select={vi.fn()}
      add={vi.fn()}
      clear={vi.fn()}
    />,
  );
  return update;
}
it("keeps original positions of repeated events and locks filtered moves", () => {
  const update = setup({ query: " MATCH ", app: "Excel", manual: true });
  screen.getByText("04");
  screen.getByText("08");
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  fireEvent.click(screen.getAllByLabelText("Move Match line items up")[0]);
  expect(update).not.toHaveBeenCalled();
});
it("moves only the chosen occurrence", () => {
  const update = setup();
  fireEvent.click(screen.getAllByLabelText("Move Match line items up")[1]);
  const next = update.mock.calls[0][0];
  expect(next[3]).toBe(steps[3]);
  expect(next[6]).toBe(steps[7]);
});
