import Decimal from "decimal.js";

import { parseAmountValue, parseDateValue } from "./parse-values";
import type {
  ColumnMapping,
  NormalizationResult,
  NormalizedTransaction,
  ParsedCsv,
  RowIssue,
} from "./types";

interface TransactionCandidate {
  rowNumber: number;
  date: string;
  description: string;
  amount: string;
  identity: string;
}

function issue(
  rowNumber: number,
  code: RowIssue["code"],
  message: string,
  severity: RowIssue["severity"] = "error",
): RowIssue {
  return { rowNumber, code, severity, message };
}

function hashFitId(value: string) {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function getSplitAmount(
  debitRaw: string,
  creditRaw: string,
  rowNumber: number,
): { amount: Decimal | null; issues: RowIssue[] } {
  const debit = debitRaw ? parseAmountValue(debitRaw) : new Decimal(0);
  const credit = creditRaw ? parseAmountValue(creditRaw) : new Decimal(0);
  const issues: RowIssue[] = [];

  if (!debitRaw && !creditRaw) {
    issues.push(
      issue(rowNumber, "missing-amount", "Enter a debit or credit amount."),
    );
    return { amount: null, issues };
  }
  if ((debitRaw && !debit) || (creditRaw && !credit)) {
    issues.push(
      issue(
        rowNumber,
        "invalid-amount",
        "The debit or credit value is not a valid amount.",
      ),
    );
    return { amount: null, issues };
  }
  if (!debit || !credit) {
    return { amount: null, issues };
  }
  if (!debit.isZero() && !credit.isZero()) {
    issues.push(
      issue(
        rowNumber,
        "conflicting-split",
        "A row cannot contain both a debit and a credit amount.",
      ),
    );
    return { amount: null, issues };
  }

  return { amount: credit.abs().minus(debit.abs()), issues };
}

export function normalizeTransactions(
  parsed: ParsedCsv,
  mapping: ColumnMapping,
): NormalizationResult {
  const issues: RowIssue[] = [];
  const candidates: TransactionCandidate[] = [];

  for (const row of parsed.rows) {
    const rowIssues: RowIssue[] = [];
    const dateRaw = row.values[mapping.date] ?? "";
    const description =
      (row.values[mapping.description] ?? "").trim() || "Transaction";

    if (!Object.values(row.values).some(Boolean)) {
      rowIssues.push(
        issue(row.rowNumber, "empty-row", "This row does not contain data."),
      );
    }

    let date: string | null = null;
    if (!dateRaw) {
      rowIssues.push(
        issue(row.rowNumber, "missing-date", "This row is missing a date."),
      );
    } else {
      date = parseDateValue(dateRaw, mapping.dateOrder);
      if (!date) {
        rowIssues.push(
          issue(
            row.rowNumber,
            "invalid-date",
            `“${dateRaw}” does not match the selected date format.`,
          ),
        );
      }
    }

    let amount: Decimal | null = null;
    if (mapping.amountMode === "split") {
      const split = getSplitAmount(
        row.values[mapping.debit] ?? "",
        row.values[mapping.credit] ?? "",
        row.rowNumber,
      );
      amount = split.amount;
      rowIssues.push(...split.issues);
    } else {
      const amountRaw = row.values[mapping.amount] ?? "";
      if (!amountRaw) {
        rowIssues.push(
          issue(
            row.rowNumber,
            "missing-amount",
            "This row is missing an amount.",
          ),
        );
      } else {
        amount = parseAmountValue(amountRaw);
        if (!amount) {
          rowIssues.push(
            issue(
              row.rowNumber,
              "invalid-amount",
              `“${amountRaw}” is not a valid amount.`,
            ),
          );
        }
      }
    }

    issues.push(...rowIssues);
    if (rowIssues.some((rowIssue) => rowIssue.severity === "error")) {
      continue;
    }
    if (!date || !amount) {
      continue;
    }

    const normalizedAmount = amount.toDecimalPlaces(2).toFixed(2);
    candidates.push({
      rowNumber: row.rowNumber,
      date,
      description,
      amount: normalizedAmount,
      identity: `${date}|${normalizedAmount}|${description}`,
    });
  }

  const identityCounts = new Map<string, number>();
  for (const candidate of candidates) {
    identityCounts.set(
      candidate.identity,
      (identityCounts.get(candidate.identity) ?? 0) + 1,
    );
  }

  const occurrenceCounts = new Map<string, number>();
  const transactions: NormalizedTransaction[] = candidates.map((candidate) => {
    const occurrence = occurrenceCounts.get(candidate.identity) ?? 0;
    occurrenceCounts.set(candidate.identity, occurrence + 1);

    if ((identityCounts.get(candidate.identity) ?? 0) > 1) {
      issues.push(
        issue(
          candidate.rowNumber,
          "duplicate-row",
          "This transaction appears more than once in the CSV.",
          "warning",
        ),
      );
    }

    return {
      rowNumber: candidate.rowNumber,
      date: candidate.date,
      description: candidate.description,
      amount: candidate.amount,
      fitId: `csvtoqbo-${hashFitId(`${candidate.identity}|${occurrence}`)}`,
    };
  });

  issues.sort((left, right) => left.rowNumber - right.rowNumber);
  return { transactions, issues };
}
