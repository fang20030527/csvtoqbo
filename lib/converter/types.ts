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
