// @vitest-environment jsdom
import { it, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { demo, variants } from "../../domain/model";
import { CaseMetrics } from "./CaseMetrics";

afterEach(cleanup);
it("shows the frequency of a correction path and formats the time", () => {
  render(
    <CaseMetrics
      run={demo[1]}
      groups={variants(demo)}
      caseCount={demo.length}
      duration={125}
      hand={0}
    />,
  );
  screen.getByText("2m 5s");
  screen.getByText("0s");
  screen.getByText("Variant 2 of 3");
  screen.getByText("6 / 24 cases");
});
