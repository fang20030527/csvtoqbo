import type {
  ColumnMapping,
  DateOrder,
  DetectionResult,
  ParsedCsv,
} from "./types";

type FieldKind = "date" | "description" | "amount" | "debit" | "credit";

const headerAliases: Record<FieldKind, readonly string[]> = {
  date: [
    "date",
    "posted date",
    "posting date",
    "transaction date",
    "value date",
  ],
  description: [
    "description",
    "payee",
    "merchant",
    "name",
    "memo",
    "details",
    "narrative",
  ],
  amount: ["amount", "transaction amount", "value"],
  debit: ["debit", "withdrawal", "money out", "charge"],
  credit: ["credit", "deposit", "money in", "payment"],
};

interface ScoredHeader {
  header: string;
  score: number;
  tied: boolean;
}

function normalizeHeader(value: string) {
  return value.toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
}

function looksLikeDate(value: string) {
  return (
    /^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(value) ||
    /^\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}$/.test(value) ||
    /^(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2},?\s+\d{2,4}$/i.test(
      value,
    )
  );
}

function looksLikeAmount(value: string) {
  const compact = value.trim().replace(/[$£€¥\s]/g, "");
  return /^[-+]?\(?\d[\d.,]*\)?$/.test(compact);
}

function sampleScore(parsed: ParsedCsv, header: string, kind: FieldKind) {
  const values = parsed.rows
    .slice(0, 12)
    .map((row) => row.values[header] ?? "")
    .filter(Boolean);

  if (values.length === 0) {
    return 0;
  }

  if (kind === "date") {
    return Math.round(
      (values.filter(looksLikeDate).length / values.length) * 30,
    );
  }

  if (kind === "amount" || kind === "debit" || kind === "credit") {
    return Math.round(
      (values.filter(looksLikeAmount).length / values.length) * 30,
    );
  }

  const descriptive = values.filter(
    (value) => !looksLikeDate(value) && !looksLikeAmount(value),
  ).length;
  return Math.round((descriptive / values.length) * 25);
}

function headerScore(header: string, kind: FieldKind) {
  const normalized = normalizeHeader(header);
  const aliases = headerAliases[kind];

  if (aliases.includes(normalized)) {
    return 100;
  }

  return aliases.some(
    (alias) =>
      normalized.includes(alias) ||
      (alias.includes(" ") && alias.includes(normalized)),
  )
    ? 60
    : 0;
}

function scoreHeaders(parsed: ParsedCsv, kind: FieldKind): ScoredHeader {
  const ranked = parsed.headers
    .map((header) => ({
      header,
      score: headerScore(header, kind) + sampleScore(parsed, header, kind),
    }))
    .sort((left, right) => right.score - left.score);

  const winner = ranked[0] ?? { header: "", score: 0 };
  return {
    ...winner,
    tied:
      winner.score > 0 &&
      ranked.filter((candidate) => candidate.score === winner.score).length > 1,
  };
}

function inferDateOrder(parsed: ParsedCsv, header: string): DateOrder {
  for (const row of parsed.rows.slice(0, 12)) {
    const value = row.values[header] ?? "";
    if (/^\d{4}[-/.]/.test(value)) {
      return "ymd";
    }

    const match = value.match(/^(\d{1,2})[-/.](\d{1,2})[-/.]\d{2,4}$/);
    if (!match) {
      continue;
    }

    const first = Number(match[1]);
    const second = Number(match[2]);
    if (first > 12) {
      return "dmy";
    }
    if (second > 12) {
      return "mdy";
    }
  }

  return "mdy";
}

function needsConfirmation(result: ScoredHeader) {
  return result.score < 60 || result.tied;
}

export function detectColumns(parsed: ParsedCsv): DetectionResult {
  const date = scoreHeaders(parsed, "date");
  const description = scoreHeaders(parsed, "description");
  const amount = scoreHeaders(parsed, "amount");
  const debit = scoreHeaders(parsed, "debit");
  const credit = scoreHeaders(parsed, "credit");
  const usesSplit =
    debit.score >= 60 &&
    credit.score >= 60 &&
    debit.header !== credit.header &&
    debit.score + credit.score > amount.score;

  const mapping: ColumnMapping = {
    date: date.header,
    description: description.header,
    amountMode: usesSplit ? "split" : "single",
    amount: usesSplit ? "" : amount.header,
    debit: usesSplit ? debit.header : "",
    credit: usesSplit ? credit.header : "",
    dateOrder: inferDateOrder(parsed, date.header),
  };

  const confirmation: DetectionResult["needsConfirmation"] = [];
  if (needsConfirmation(date)) {
    confirmation.push("date");
  }
  if (needsConfirmation(description)) {
    confirmation.push("description");
  }
  if (
    usesSplit
      ? needsConfirmation(debit) || needsConfirmation(credit)
      : needsConfirmation(amount)
  ) {
    confirmation.push("amount");
  }

  return { mapping, needsConfirmation: confirmation };
}
