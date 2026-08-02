import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ConversionGuide } from "@/app/components/ConversionGuide";

describe("ConversionGuide", () => {
  it("explains CSV-to-QBO conversion in three useful sections", () => {
    const { container } = render(<ConversionGuide />);

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Convert CSV to QBO without uploading financial data",
      }),
    ).toBeInTheDocument();
    expect(container).toHaveTextContent(/CSV to QuickBooks/i);
    expect(container).toHaveTextContent(/bank CSV to a QBO file/i);

    const articles = container.querySelectorAll("article");
    expect(articles).toHaveLength(3);
    expect(
      within(articles[0]).getByRole("heading", {
        name: "Why QBO is different",
      }),
    ).toBeInTheDocument();
    expect(
      within(articles[1]).getByRole("heading", {
        name: "A private conversion workflow",
      }),
    ).toBeInTheDocument();
    expect(
      within(articles[2]).getByRole("heading", {
        name: "Built for transaction exports",
      }),
    ).toBeInTheDocument();
  });
});
