import Papa from "papaparse";

import type { ParsedCsv } from "./types";

type CsvRecord = Record<string, string | undefined>;

export function parseCsv(text: string): ParsedCsv {
  const result = Papa.parse<CsvRecord>(text.replace(/^\uFEFF/, ""), {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (header) => header.trim(),
  });

  const headers = (result.meta.fields ?? []).filter(Boolean);
  const rows = result.data
    .map((record, index) => ({
      rowNumber: index + 2,
      values: Object.fromEntries(
        headers.map((header) => [header, String(record[header] ?? "").trim()]),
      ),
    }))
    .filter((row) => Object.values(row.values).some((value) => value !== ""));

  return {
    headers,
    rows,
    delimiter: result.meta.delimiter,
    errors: result.errors.map(
      (error) =>
        `${error.message}${typeof error.row === "number" ? ` (row ${error.row + 1})` : ""}`,
    ),
  };
}
