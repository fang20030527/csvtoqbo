import { describe, expect, it } from "vitest";

import { detectColumns } from "@/lib/converter/detect-columns";
import { parseCsv } from "@/lib/converter/parse-csv";

describe("parseCsv", () => {
  it("parses a comma-delimited bank export", () => {
    expect(
      parseCsv("Date,Description,Amount\n01/02/2026,Coffee,-4.50"),
    ).toMatchObject({
      headers: ["Date", "Description", "Amount"],
      delimiter: ",",
      rows: [
        {
          rowNumber: 2,
          values: {
            Date: "01/02/2026",
            Description: "Coffee",
            Amount: "-4.50",
          },
        },
      ],
    });
  });

  it.each([
    ["Date;Description;Amount\n2026-01-02;Coffee;-4.50", ";"],
    ["Date\tDescription\tAmount\n2026-01-02\tCoffee\t-4.50", "\t"],
  ])("detects alternate delimiters", (input, delimiter) => {
    expect(parseCsv(input).delimiter).toBe(delimiter);
  });

  it("trims headers and values and skips blank rows", () => {
    const parsed = parseCsv(
      " Date , Description , Amount \n 2026-01-02 , Coffee , -4.50 \n,,\n",
    );

    expect(parsed.headers).toEqual(["Date", "Description", "Amount"]);
    expect(parsed.rows).toHaveLength(1);
    expect(parsed.rows[0]?.values.Description).toBe("Coffee");
  });

  it("reports malformed quoted input without throwing", () => {
    const parsed = parseCsv('Date,Description,Amount\n2026-01-02,"Coffee,-4.50');

    expect(parsed.errors.length).toBeGreaterThan(0);
  });
});

describe("detectColumns", () => {
  it("detects a signed amount layout", () => {
    expect(
      detectColumns(
        parseCsv(
          "Transaction Date,Merchant,Transaction Amount\n2026-01-02,Coffee,-4.50",
        ),
      ),
    ).toMatchObject({
      mapping: {
        date: "Transaction Date",
        description: "Merchant",
        amountMode: "single",
        amount: "Transaction Amount",
      },
      needsConfirmation: [],
    });
  });

  it("detects separate debit and credit columns", () => {
    expect(
      detectColumns(
        parseCsv(
          "Posted Date,Payee,Debit,Credit\n02/01/2026,Rent,900,\n02/02/2026,Refund,,40",
        ),
      ),
    ).toMatchObject({
      mapping: {
        date: "Posted Date",
        description: "Payee",
        amountMode: "split",
        debit: "Debit",
        credit: "Credit",
      },
      needsConfirmation: [],
    });
  });

  it("uses sample values but asks for confirmation for unknown headers", () => {
    const result = detectColumns(
      parseCsv("When,Who,Metric X\n2026-01-02,Coffee,-4.50"),
    );

    expect(result.mapping.date).toBe("When");
    expect(result.mapping.amount).toBe("Metric X");
    expect(result.needsConfirmation).toContain("description");
    expect(result.needsConfirmation).toContain("amount");
  });

  it("asks for confirmation when two headers tie", () => {
    const result = detectColumns(
      parseCsv(
        "Date,Posted Date,Description,Amount\n2026-01-02,2026-01-02,Coffee,-4.50",
      ),
    );

    expect(result.needsConfirmation).toContain("date");
  });
});
