// @vitest-environment jsdom
import { it, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import { CaseMetrics } from "./CaseMetrics";

afterEach(cleanup);
it("shows the frequency of a correction path and formats the time", () => {
  render(
    <CaseMetrics
      stepCount={10}
      rank={2}
      variantCount={3}
      frequency={6}
      caseCount={24}
      duration={125}
      hand={0}
    />,
  );
  screen.getByText("2m 5s");
  screen.getByText("0s");
  screen.getByText("Variant 2 of 3");
  screen.getByText("6 / 24 cases");
});
