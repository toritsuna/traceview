// @vitest-environment jsdom
import { it, expect, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import App from "./App";
import { key } from "./storage";
afterEach(() => {
  cleanup();
  localStorage.clear();
});
it("filters without changing the case total and recovers from empty results", () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText("Search steps"), {
    target: { value: "xyz" },
  });
  screen.getByText("No matching steps.");
  screen.getByText("3m 14s");
  fireEvent.click(screen.getByText("Clear filters"));
  screen.getByText("6 of 6");
});
it("persists edits and regroups cases", () => {
  localStorage.setItem(key, "broken");
  render(<App />);
  fireEvent.change(screen.getByLabelText("Step name"), {
    target: { value: "Review message" },
  });
  fireEvent.click(screen.getByText("Save step"));
  cleanup();
  render(<App />);
  screen.getByText("Review message");
  screen.getByText("1 / 24 cases");
});
import { vi } from "vitest";
it("discards unsaved edits on reset", () => {
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
  render(<App />);
  fireEvent.change(screen.getByLabelText("Step name"), {
    target: { value: "Temporary" },
  });
  fireEvent.click(screen.getByText("Reset all cases"));
  screen.getByDisplayValue("Open invoice email");
  confirm.mockRestore();
});
