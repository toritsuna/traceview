// @vitest-environment jsdom
import { it, expect, vi, afterEach } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { demo, total } from "../../domain/model";
import { EventSequence } from "./EventSequence";
import { emptyFilters, filterSteps } from "./filters";

afterEach(cleanup);
const steps = demo[1].steps;
function setup(filters = emptyFilters) {
  const onMove = vi.fn();
  render(
    <EventSequence
      stepCount={steps.length}
      visible={filterSteps(steps, filters)}
      duration={total(steps)}
      filters={filters}
      onFilter={vi.fn()}
      onMove={onMove}
      select={vi.fn()}
      add={vi.fn()}
      clear={vi.fn()}
    />,
  );
  return onMove;
}
it("keeps original positions of repeated events and locks filtered moves", () => {
  const onMove = setup({ query: " MATCH ", app: "Excel", manual: true });
  screen.getByText("04");
  screen.getByText("08");
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  fireEvent.click(screen.getAllByLabelText("Move Match line items up")[0]);
  expect(onMove).not.toHaveBeenCalled();
});
it("moves only the chosen occurrence", () => {
  const onMove = setup();
  expect(screen.queryByText("No matching steps.")).toBeNull();
  fireEvent.click(screen.getAllByLabelText("Move Match line items up")[1]);
  expect(onMove).toHaveBeenCalledWith(steps[7].id, -1);
});
it("shows the empty message only when all rows are hidden", () => {
  setup({ ...emptyFilters, query: "nonexistent" });
  screen.getByText("No matching steps.");
  expect(screen.queryAllByRole("listitem")).toHaveLength(0);
});
