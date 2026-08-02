import type {
  AccountConfig,
  NormalizedTransaction,
} from "./types";

const headers = [
  "OFXHEADER:100",
  "DATA:OFXSGML",
  "VERSION:102",
  "SECURITY:NONE",
  "ENCODING:USASCII",
  "CHARSET:1252",
  "COMPRESSION:NONE",
  "OLDFILEUID:NONE",
  "NEWFILEUID:NONE",
].join("\r\n");

function escapeOfx(value: string, maxLength = 255) {
  const compact = Array.from(value.trim().replace(/[\u0000-\u001f\u007f]+/g, " "))
    .slice(0, maxLength)
    .join("");

  return Array.from(compact)
    .map((character) => {
      if (character === "&") {
        return "&amp;";
      }
      if (character === "<") {
        return "&lt;";
      }
      if (character === ">") {
        return "&gt;";
      }

      const codePoint = character.codePointAt(0) ?? 32;
      return codePoint > 126 ? `&#${codePoint};` : character;
    })
    .join("");
}

function formatServerDate(value: Date) {
  const year = value.getUTCFullYear().toString().padStart(4, "0");
  const month = (value.getUTCMonth() + 1).toString().padStart(2, "0");
  const day = value.getUTCDate().toString().padStart(2, "0");
  const hour = value.getUTCHours().toString().padStart(2, "0");
  const minute = value.getUTCMinutes().toString().padStart(2, "0");
  const second = value.getUTCSeconds().toString().padStart(2, "0");
  return `${year}${month}${day}${hour}${minute}${second}.000[0:GMT]`;
}

function statementTransactions(transactions: NormalizedTransaction[]) {
  return transactions
    .map((transaction) =>
      [
        "<STMTTRN>",
        `<TRNTYPE>${transaction.amount.startsWith("-") ? "DEBIT" : "CREDIT"}`,
        `<DTPOSTED>${transaction.date}120000`,
        `<TRNAMT>${transaction.amount}`,
        `<FITID>${escapeOfx(transaction.fitId, 255)}`,
        `<NAME>${escapeOfx(transaction.description, 32)}`,
        `<MEMO>${escapeOfx(transaction.description, 255)}`,
        "</STMTTRN>",
      ].join("\r\n"),
    )
    .join("\r\n");
}

function signOn(account: AccountConfig, generatedAt: Date) {
  const institution = account.kind === "bank" ? account.bankId : "0";
  const lines = [
    "<SIGNONMSGSRSV1>",
    "<SONRS>",
    "<STATUS>",
    "<CODE>0",
    "<SEVERITY>INFO",
    "</STATUS>",
    `<DTSERVER>${formatServerDate(generatedAt)}`,
    "<LANGUAGE>ENG",
    "<FI>",
    "<ORG>csvtoqbo",
    `<FID>${escapeOfx(institution || "0", 32)}`,
    "</FI>",
  ];

  if (account.intuBid.trim()) {
    lines.push(`<INTU.BID>${escapeOfx(account.intuBid, 32)}`);
  }

  lines.push("</SONRS>", "</SIGNONMSGSRSV1>");
  return lines.join("\r\n");
}

function bankStatement(
  transactions: NormalizedTransaction[],
  account: AccountConfig,
  generatedAt: Date,
) {
  const sortedDates = transactions.map(({ date }) => date).sort();
  return [
    "<BANKMSGSRSV1>",
    "<STMTTRNRS>",
    `<TRNUID>csvtoqbo-${generatedAt.getTime()}`,
    "<STATUS>",
    "<CODE>0",
    "<SEVERITY>INFO",
    "</STATUS>",
    "<STMTRS>",
    `<CURDEF>${account.currency}`,
    "<BANKACCTFROM>",
    `<BANKID>${escapeOfx(account.bankId || "000000000", 32)}`,
    `<ACCTID>${escapeOfx(account.accountId, 64)}`,
    `<ACCTTYPE>${account.bankType}`,
    "</BANKACCTFROM>",
    "<BANKTRANLIST>",
    `<DTSTART>${sortedDates[0]}000000`,
    `<DTEND>${sortedDates.at(-1)}235959`,
    statementTransactions(transactions),
    "</BANKTRANLIST>",
    "</STMTRS>",
    "</STMTTRNRS>",
    "</BANKMSGSRSV1>",
  ].join("\r\n");
}

function cardStatement(
  transactions: NormalizedTransaction[],
  account: AccountConfig,
  generatedAt: Date,
) {
  const sortedDates = transactions.map(({ date }) => date).sort();
  return [
    "<CREDITCARDMSGSRSV1>",
    "<CCSTMTTRNRS>",
    `<TRNUID>csvtoqbo-${generatedAt.getTime()}`,
    "<STATUS>",
    "<CODE>0",
    "<SEVERITY>INFO",
    "</STATUS>",
    "<CCSTMTRS>",
    `<CURDEF>${account.currency}`,
    "<CCACCTFROM>",
    `<ACCTID>${escapeOfx(account.accountId, 64)}`,
    "</CCACCTFROM>",
    "<BANKTRANLIST>",
    `<DTSTART>${sortedDates[0]}000000`,
    `<DTEND>${sortedDates.at(-1)}235959`,
    statementTransactions(transactions),
    "</BANKTRANLIST>",
    "</CCSTMTRS>",
    "</CCSTMTTRNRS>",
    "</CREDITCARDMSGSRSV1>",
  ].join("\r\n");
}

export function generateQbo(
  transactions: NormalizedTransaction[],
  account: AccountConfig,
  generatedAt = new Date(),
) {
  if (transactions.length === 0) {
    throw new Error("QBO generation requires at least one valid transaction.");
  }
  if (!account.accountId.trim()) {
    throw new Error("Enter an account identifier before generating a QBO file.");
  }

  const statement =
    account.kind === "bank"
      ? bankStatement(transactions, account, generatedAt)
      : cardStatement(transactions, account, generatedAt);

  return `${headers}\r\n\r\n<OFX>\r\n${signOn(
    account,
    generatedAt,
  )}\r\n${statement}\r\n</OFX>\r\n`;
}
