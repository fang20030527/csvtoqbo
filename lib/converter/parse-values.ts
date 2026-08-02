import Decimal from "decimal.js";

import type { DateOrder } from "./types";

const monthNumbers: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

function normalizeYear(value: number) {
  if (value >= 100) {
    return value;
  }
  return value <= 69 ? value + 2000 : value + 1900;
}

function formatValidDate(year: number, month: number, day: number) {
  const normalizedYear = normalizeYear(year);
  const date = new Date(Date.UTC(normalizedYear, month - 1, day));
  if (
    date.getUTCFullYear() !== normalizedYear ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return `${normalizedYear.toString().padStart(4, "0")}${month
    .toString()
    .padStart(2, "0")}${day.toString().padStart(2, "0")}`;
}

export function parseDateValue(value: string, order: DateOrder) {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const iso = trimmed.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (iso) {
    return formatValidDate(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  }

  const numeric = trimmed.match(
    /^(\d{1,4})[-/.](\d{1,2})[-/.](\d{1,4})$/,
  );
  if (numeric) {
    const first = Number(numeric[1]);
    const second = Number(numeric[2]);
    const third = Number(numeric[3]);

    if (order === "dmy") {
      return formatValidDate(third, second, first);
    }
    if (order === "ymd") {
      return formatValidDate(first, second, third);
    }
    return formatValidDate(third, first, second);
  }

  const monthFirst = trimmed.match(
    /^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{2,4})$/,
  );
  if (monthFirst) {
    const month = monthNumbers[monthFirst[1].slice(0, 3).toLowerCase()];
    return month
      ? formatValidDate(Number(monthFirst[3]), month, Number(monthFirst[2]))
      : null;
  }

  const dayFirst = trimmed.match(
    /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{2,4})$/,
  );
  if (dayFirst) {
    const month = monthNumbers[dayFirst[2].slice(0, 3).toLowerCase()];
    return month
      ? formatValidDate(Number(dayFirst[3]), month, Number(dayFirst[1]))
      : null;
  }

  return null;
}

function normalizeSeparators(value: string) {
  const lastComma = value.lastIndexOf(",");
  const lastPeriod = value.lastIndexOf(".");

  if (lastComma >= 0 && lastPeriod >= 0) {
    const decimalSeparator = lastComma > lastPeriod ? "," : ".";
    const groupingSeparator = decimalSeparator === "," ? "." : ",";
    return value.split(groupingSeparator).join("").replace(decimalSeparator, ".");
  }

  const separator = lastComma >= 0 ? "," : lastPeriod >= 0 ? "." : "";
  if (!separator) {
    return value;
  }

  const index = value.lastIndexOf(separator);
  const digitsAfter = value.length - index - 1;
  const digitsBefore = value.slice(0, index).replace(/\D/g, "").length;
  const isGrouping =
    digitsAfter === 3 &&
    digitsBefore >= 1 &&
    digitsBefore <= 3 &&
    value.indexOf(separator) === index;

  return isGrouping
    ? value.replace(separator, "")
    : `${value.slice(0, index).split(separator).join("")}.${value.slice(index + 1)}`;
}

export function parseAmountValue(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const parenthesized = /^\(.*\)$/.test(trimmed);
  const explicitlyNegative = trimmed.includes("-");
  const numeric = trimmed.replace(/[^\d.,]/g, "");
  if (!numeric || !/\d/.test(numeric)) {
    return null;
  }

  const normalized = normalizeSeparators(numeric);
  if (!/^\d+(?:\.\d+)?$/.test(normalized)) {
    return null;
  }

  try {
    const amount = new Decimal(normalized);
    return parenthesized || explicitlyNegative ? amount.negated() : amount;
  } catch {
    return null;
  }
}
