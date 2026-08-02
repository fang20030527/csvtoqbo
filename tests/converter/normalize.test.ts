import { describe, expect, it } from "vitest";

import { normalizeTransactions } from "@/lib/converter/normalize";
import {
  parseAmountValue,
  parseDateValue,
} from "@/lib/converter/parse-values";
import { parseCsv } from "@/lib/converter/parse-csv";
import type { ColumnMapping } from "@/lib/converter/types";

const singleMapping: ColumnMapping = {
  date: "Date",
  description: "Description",
  amountMode: "single",
  amount: "Amount",
  debit: "",
  credit: "",
  dateOrder: "mdy",
};

describe("parseDateValue", () => {
  it.each([
    ["12/31/2025", "mdy", "20251231"],
    ["31/12/2025", "dmy", "20251231"],
    ["2025-12-31", "ymd", "20251231"],
    ["31.12.25", "dmy", "20251231"],
    ["Jan 2, 2026", "mdy", "20260102"],
    ["2 Jan 2026", "dmy", "20260102"],
    ["01/02/69", "mdy", "20690102"],
    ["01/02/70", "mdy", "19700102"],
  ] as const)("parses %s as %s", (input, order, expected) => {
    expect(parseDateValue(input, order)).toBe(expected);
  });

  it("rejects an impossible calendar date", () => {
    expect(parseDateValue("02/30/2026", "mdy")).toBeNull();
  });
});

describe("parseAmountValue", () => {
  it.each([
    ["($1,234.56)", "-1234.56"],
    ["1.234,56", "1234.56"],
    ["£ 4,200.00", "4200.00"],
    ["-4,50", "-4.50"],
    ["1,234", "1234.00"],
  ])("parses %s", (input, expected) => {
    expect(parseAmountValue(input)?.toFixed(2)).toBe(expected);
  });

  it("rejects text that is not an amount", () => {
    expect(parseAmountValue("not money")).toBeNull();
  });
});

describe("normalizeTransactions", () => {
  it("normalizes signed amounts and creates stable FITIDs", () => {
    const parsed = parseCsv(
      "Date,Description,Amount\n01/02/2026,Coffee,-4.50\n01/03/2026,Client payment,1250",
    );

    const first = normalizeTransactions(parsed, singleMapping);
    const second = normalizeTransactions(parsed, singleMapping);

    expect(first.issues).toEqual([]);
    expect(first.transactions).toMatchObject([
      {
        rowNumber: 2,
        date: "20260102",
        description: "Coffee",
        amount: "-4.50",
      },
      {
        rowNumber: 3,
        date: "20260103",
        description: "Client payment",
        amount: "1250.00",
      },
    ]);
    expect(first.transactions[0]?.fitId).toMatch(/^csvtoqbo-[0-9a-f]{8}$/);
    expect(first.transactions.map((transaction) => transaction.fitId)).toEqual(
      second.transactions.map((transaction) => transaction.fitId),
    );
  });

  it("calculates split amounts as credit minus debit", () => {
    const parsed = parseCsv(
      "Date,Description,Debit,Credit\n01/02/2026,Coffee,4.50,\n01/03/2026,Refund,,12.75",
    );
    const mapping: ColumnMapping = {
      ...singleMapping,
      amountMode: "split",
      amount: "",
      debit: "Debit",
      credit: "Credit",
    };

    expect(
      normalizeTransactions(parsed, mapping).transactions.map(
        (transaction) => transaction.amount,
      ),
    ).toEqual(["-4.50", "12.75"]);
  });

  it("excludes invalid rows and reports source-row errors", () => {
    const parsed = parseCsv(
      "Date,Description,Amount\n,Coffee,-4.50\n02/30/2026,Bad date,2\n01/03/2026,Missing,\n01/04/2026,Text,nope",
    );
    const result = normalizeTransactions(parsed, singleMapping);

    expect(result.transactions).toEqual([]);
    expect(result.issues).toMatchObject([
      { rowNumber: 2, code: "missing-date", severity: "error" },
      { rowNumber: 3, code: "invalid-date", severity: "error" },
      { rowNumber: 4, code: "missing-amount", severity: "error" },
      { rowNumber: 5, code: "invalid-amount", severity: "error" },
    ]);
  });

  it("rejects a split row containing both debit and credit", () => {
    const parsed = parseCsv(
      "Date,Description,Debit,Credit\n01/02/2026,Conflict,4.50,2.00",
    );
    const mapping: ColumnMapping = {
      ...singleMapping,
      amountMode: "split",
      amount: "",
      debit: "Debit",
      credit: "Credit",
    };

    expect(normalizeTransactions(parsed, mapping)).toMatchObject({
      transactions: [],
      issues: [
        { rowNumber: 2, code: "conflicting-split", severity: "error" },
      ],
    });
  });

  it("keeps repeated transactions importable with distinct stable FITIDs", () => {
    const parsed = parseCsv(
      "Date,Description,Amount\n01/02/2026,Coffee,-4.50\n01/02/2026,Coffee,-4.50",
    );
    const first = normalizeTransactions(parsed, singleMapping);
    const second = normalizeTransactions(parsed, singleMapping);

    expect(first.transactions).toHaveLength(2);
    expect(new Set(first.transactions.map(({ fitId }) => fitId)).size).toBe(2);
    expect(first.issues).toMatchObject([
      { rowNumber: 2, code: "duplicate-row", severity: "warning" },
      { rowNumber: 3, code: "duplicate-row", severity: "warning" },
    ]);
    expect(first.transactions.map(({ fitId }) => fitId)).toEqual(
      second.transactions.map(({ fitId }) => fitId),
    );
  });
});
