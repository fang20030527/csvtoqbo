export type AmountMode = "single" | "split";
export type DateOrder = "mdy" | "dmy" | "ymd";

export interface SourceRow {
  rowNumber: number;
  values: Record<string, string>;
}

export interface ParsedCsv {
  headers: string[];
  rows: SourceRow[];
  delimiter: string;
  errors: string[];
}

export interface ColumnMapping {
  date: string;
  description: string;
  amountMode: AmountMode;
  amount: string;
  debit: string;
  credit: string;
  dateOrder: DateOrder;
}

export interface DetectionResult {
  mapping: ColumnMapping;
  needsConfirmation: Array<"date" | "description" | "amount">;
}

export interface NormalizedTransaction {
  rowNumber: number;
  date: string;
  description: string;
  amount: string;
  fitId: string;
}

export interface RowIssue {
  rowNumber: number;
  code:
    | "missing-date"
    | "invalid-date"
    | "missing-amount"
    | "invalid-amount"
    | "conflicting-split"
    | "empty-row"
    | "duplicate-row";
  severity: "error" | "warning";
  message: string;
}

export interface NormalizationResult {
  transactions: NormalizedTransaction[];
  issues: RowIssue[];
}

export type CurrencyCode = "USD" | "CAD" | "GBP" | "EUR";

export interface AccountConfig {
  kind: "bank" | "credit-card";
  bankType: "CHECKING" | "SAVINGS";
  currency: CurrencyCode;
  accountId: string;
  bankId: string;
  intuBid: string;
}
