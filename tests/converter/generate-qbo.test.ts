import { describe, expect, it } from "vitest";

import { generateQbo } from "@/lib/converter/generate-qbo";
import type {
  AccountConfig,
  NormalizedTransaction,
} from "@/lib/converter/types";

const transactions: NormalizedTransaction[] = [
  {
    rowNumber: 2,
    date: "20260102",
    description: "Café & Tea <Main>",
    amount: "-4.50",
    fitId: "csvtoqbo-a1b2c3d4",
  },
  {
    rowNumber: 3,
    date: "20260105",
    description: "Client payment",
    amount: "1250.00",
    fitId: "csvtoqbo-e5f6a7b8",
  },
];

const bankAccount: AccountConfig = {
  kind: "bank",
  bankType: "CHECKING",
  currency: "USD",
  accountId: "checking-4421",
  bankId: "000000000",
  intuBid: "3000",
};

const generatedAt = new Date("2026-01-10T12:34:56.000Z");

describe("generateQbo", () => {
  it("serializes a bank account as OFX 1.02", () => {
    const qbo = generateQbo(transactions, bankAccount, generatedAt);

    expect(qbo).toContain("OFXHEADER:100");
    expect(qbo).toContain("VERSION:102");
    expect(qbo).toContain("ENCODING:USASCII");
    expect(qbo).toContain("<DTSERVER>20260110123456.000[0:GMT]");
    expect(qbo).toContain("<INTU.BID>3000");
    expect(qbo).toContain("<BANKMSGSRSV1>");
    expect(qbo).toContain("<BANKACCTFROM>");
    expect(qbo).toContain("<BANKID>000000000");
    expect(qbo).toContain("<ACCTID>checking-4421");
    expect(qbo).toContain("<ACCTTYPE>CHECKING");
    expect(qbo).toContain("<DTSTART>20260102000000");
    expect(qbo).toContain("<DTEND>20260105235959");
    expect(qbo).toContain("<TRNTYPE>DEBIT");
    expect(qbo).toContain("<TRNAMT>-4.50");
    expect(qbo).toContain("<FITID>csvtoqbo-a1b2c3d4");
    expect(qbo).toContain("Caf&#233; &amp; Tea &lt;Main&gt;");
    expect(qbo).not.toContain("<LEDGERBAL>");
  });

  it("serializes a credit-card account without bank-only fields", () => {
    const account: AccountConfig = {
      ...bankAccount,
      kind: "credit-card",
      currency: "EUR",
      accountId: "card-0088",
      intuBid: "",
    };
    const qbo = generateQbo(transactions, account, generatedAt);

    expect(qbo).toContain("<CREDITCARDMSGSRSV1>");
    expect(qbo).toContain("<CCSTMTTRNRS>");
    expect(qbo).toContain("<CCACCTFROM>");
    expect(qbo).toContain("<ACCTID>card-0088");
    expect(qbo).toContain("<CURDEF>EUR");
    expect(qbo).toContain("<TRNTYPE>CREDIT");
    expect(qbo).not.toContain("<BANKID>");
    expect(qbo).not.toContain("<ACCTTYPE>");
    expect(qbo).not.toContain("<INTU.BID>");
  });

  it("escapes account metadata and strips control characters", () => {
    const qbo = generateQbo(
      transactions,
      {
        ...bankAccount,
        accountId: "Main & Reserve\n2026",
      },
      generatedAt,
    );

    expect(qbo).toContain("<ACCTID>Main &amp; Reserve 2026");
    expect(qbo).not.toContain("Reserve\n2026");
  });

  it("rejects generation without transactions or an account identifier", () => {
    expect(() => generateQbo([], bankAccount, generatedAt)).toThrow(
      "at least one valid transaction",
    );
    expect(() =>
      generateQbo(
        transactions,
        { ...bankAccount, accountId: " " },
        generatedAt,
      ),
    ).toThrow("account identifier");
  });
});
