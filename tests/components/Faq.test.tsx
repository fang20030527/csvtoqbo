import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Faq } from "@/app/components/Faq";

const expectedQuestions = [
  "What is a QBO file?",
  "How do I convert CSV to QBO?",
  "Can I convert CSV to QBO for free?",
  "Can QuickBooks import a CSV file directly?",
  "Which CSV columns are required?",
  "Are separate debit and credit columns supported?",
  "Which date formats are supported?",
  "Does it work for bank and credit-card accounts?",
  "Which currencies are supported?",
  "Is my financial data uploaded or stored?",
  "What if a column is detected incorrectly?",
  "How do I import the downloaded QBO file into QuickBooks?",
];

describe("Faq", () => {
  it("renders twelve long-tail questions as native disclosures", () => {
    const { container } = render(<Faq />);

    expect(container.querySelectorAll("details")).toHaveLength(12);
    expect(container.querySelectorAll("summary")).toHaveLength(12);
    for (const question of expectedQuestions) {
      expect(screen.getByText(question)).toBeInTheDocument();
    }
    expect(container).toHaveTextContent(/MM\/DD\/YYYY/);
    expect(container).toHaveTextContent(/USD, CAD, GBP, and EUR/);
    expect(container).toHaveTextContent(/not sent to a server/);
  });
});
