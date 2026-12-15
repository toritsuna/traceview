// @vitest-environment jsdom
import { it, expect, vi, afterEach } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { demo } from "../../domain/model";
import { StepEditor } from "./StepEditor";

afterEach(cleanup);
const step = demo[0].steps[0];
it("keeps changes in a draft and saves a trimmed name", () => {
  const save = vi.fn();
  render(<StepEditor step={step} save={save} />);
  fireEvent.change(screen.getByLabelText("Step name"), {
    target: { value: "  Read  " },
  });
  expect(save).not.toHaveBeenCalled();
  expect(step.name).toBe("Open invoice email");
  fireEvent.click(screen.getByText("Save step"));
  expect(save).toHaveBeenCalledWith({ ...step, name: "Read" });
});
it("blocks blank names and hides delete when no handler is supplied", () => {
  const save = vi.fn();
  render(<StepEditor step={step} save={save} />);
  fireEvent.change(screen.getByLabelText("Step name"), {
    target: { value: " " },
  });
  fireEvent.click(screen.getByText("Save step"));
  expect(save).not.toHaveBeenCalled();
  expect(screen.queryByLabelText("Delete step")).toBeNull();
});
