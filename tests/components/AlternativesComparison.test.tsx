import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AlternativesComparison } from "@/app/components/AlternativesComparison";

describe("AlternativesComparison", () => {
  it("compares four workflow categories without universal competitor claims", () => {
    render(<AlternativesComparison />);

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Why choose csvtoqbo over alternatives?",
      }),
    ).toBeInTheDocument();

    const table = screen.getByRole("table", {
      name: "CSV to QBO conversion workflow comparison",
    });
    const tableScope = within(table);
    expect(
      tableScope.getByRole("columnheader", { name: "csvtoqbo" }),
    ).toBeInTheDocument();
    expect(
      tableScope.getByRole("columnheader", {
        name: "Manual CSV preparation",
      }),
    ).toBeInTheDocument();
    expect(
      tableScope.getByRole("columnheader", {
        name: "Upload-based online tools",
      }),
    ).toBeInTheDocument();
    expect(
      tableScope.getByRole("columnheader", {
        name: "Desktop or paid tools",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/features and policies vary by tool/i),
    ).toBeInTheDocument();
  });
});
