"use client";

import {
  type ChangeEvent,
  type DragEvent,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import { detectColumns } from "@/lib/converter/detect-columns";
import { downloadQbo, qboFilename } from "@/lib/converter/download";
import { generateQbo } from "@/lib/converter/generate-qbo";
import { normalizeTransactions } from "@/lib/converter/normalize";
import { parseCsv } from "@/lib/converter/parse-csv";
import type {
  AccountConfig,
  ColumnMapping,
  CurrencyCode,
  ParsedCsv,
} from "@/lib/converter/types";

const maxFileSize = 10 * 1024 * 1024;

type ConverterState =
  | { phase: "idle" }
  | { phase: "fatal"; message: string }
  | {
      phase: "ready";
      fileName: string;
      parsed: ParsedCsv;
      mapping: ColumnMapping;
      needsConfirmation: Array<"date" | "description" | "amount">;
    };

function initialAccount(): AccountConfig {
  return {
    kind: "bank",
    bankType: "CHECKING",
    currency: "USD",
    accountId: "",
    bankId: "000000000",
    intuBid: "",
  };
}

function readFileText(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(String(reader.result ?? "")));
    reader.addEventListener("error", () =>
      reject(new Error("The selected file could not be read.")),
    );
    reader.readAsText(file);
  });
}

function visibleDate(value: string) {
  return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
}

export function Converter() {
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<ConverterState>({ phase: "idle" });
  const [account, setAccount] = useState<AccountConfig>(initialAccount);
  const [isDragging, setIsDragging] = useState(false);
  const [partialConfirmed, setPartialConfirmed] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  const normalization = useMemo(() => {
    if (state.phase !== "ready") {
      return { transactions: [], issues: [] };
    }
    return normalizeTransactions(state.parsed, state.mapping);
  }, [state]);

  const errorIssues = normalization.issues.filter(
    ({ severity }) => severity === "error",
  );
  const warningIssues = normalization.issues.filter(
    ({ severity }) => severity === "warning",
  );
  const invalidRowCount = new Set(errorIssues.map(({ rowNumber }) => rowNumber))
    .size;
  const canDownload =
    state.phase === "ready" &&
    normalization.transactions.length > 0 &&
    account.accountId.trim().length > 0 &&
    (invalidRowCount === 0 || partialConfirmed);

  async function handleFile(file: File | undefined) {
    if (!file) {
      return;
    }

    setDownloadError("");
    setPartialConfirmed(false);
    setAccount(initialAccount());

    if (
      !file.name.toLowerCase().endsWith(".csv") &&
      file.type !== "text/csv"
    ) {
      setState({
        phase: "fatal",
        message: "Choose a CSV file to continue.",
      });
      return;
    }
    if (file.size === 0) {
      setState({
        phase: "fatal",
        message: "This CSV is empty. Choose a file with transaction rows.",
      });
      return;
    }
    if (file.size > maxFileSize) {
      setState({
        phase: "fatal",
        message: "Choose a CSV file smaller than 10 MB.",
      });
      return;
    }

    try {
      const parsed = parseCsv(await readFileText(file));
      if (parsed.headers.length === 0 || parsed.rows.length === 0) {
        setState({
          phase: "fatal",
          message:
            parsed.errors[0] ??
            "We could not find a header and transaction rows in this CSV.",
        });
        return;
      }

      const detection = detectColumns(parsed);
      setState({
        phase: "ready",
        fileName: file.name,
        parsed,
        mapping: detection.mapping,
        needsConfirmation: detection.needsConfirmation,
      });
    } catch (error) {
      setState({
        phase: "fatal",
        message:
          error instanceof Error
            ? error.message
            : "The selected file could not be read.",
      });
    }
  }

  function reset() {
    setState({ phase: "idle" });
    setAccount(initialAccount());
    setPartialConfirmed(false);
    setDownloadError("");
    setIsDragging(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function updateMapping(patch: Partial<ColumnMapping>) {
    setPartialConfirmed(false);
    setState((current) =>
      current.phase === "ready"
        ? {
            ...current,
            mapping: { ...current.mapping, ...patch },
          }
        : current,
    );
  }

  function updateAccount(patch: Partial<AccountConfig>) {
    setAccount((current) => ({ ...current, ...patch }));
  }

  function handleDownload() {
    if (state.phase !== "ready" || !canDownload) {
      return;
    }

    try {
      const content = generateQbo(normalization.transactions, account);
      downloadQbo(content, qboFilename(state.fileName));
      setDownloadError("");
    } catch (error) {
      setDownloadError(
        error instanceof Error
          ? error.message
          : "The QBO file could not be generated. Try again.",
      );
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    void handleFile(event.dataTransfer.files[0]);
  }

  return (
    <section className="converter-card" aria-labelledby="converter-title">
      <div className="converter-card__topline">
        <div>
          <p className="eyebrow">Private converter</p>
          <h2 id="converter-title">
            {state.phase === "ready" ? "Check your transactions" : "CSV → QBO"}
          </h2>
        </div>
        <div className="step-indicator" aria-label="Conversion progress">
          <span className="is-active">1 Upload</span>
          <span className={state.phase === "ready" ? "is-active" : ""}>
            2 Check
          </span>
          <span>3 Download</span>
        </div>
      </div>

      {state.phase !== "ready" ? (
        <div
          className={`dropzone${isDragging ? " is-dragging" : ""}`}
          data-testid="csv-dropzone"
          onDragEnter={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
        >
          <div className="dropzone__mark" aria-hidden="true">
            CSV
          </div>
          <p className="dropzone__title">Drop your CSV here</p>
          <p className="dropzone__support">
            Bank or credit-card exports up to 10 MB
          </p>
          <label className="button button--primary" htmlFor={fileInputId}>
            Choose CSV file
          </label>
          <input
            ref={fileInputRef}
            id={fileInputId}
            className="visually-hidden"
            type="file"
            accept=".csv,text/csv"
            aria-label="Choose CSV file"
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              void handleFile(event.target.files?.[0])
            }
          />
          {state.phase === "fatal" ? (
            <p className="inline-alert" role="alert">
              {state.message}
            </p>
          ) : null}
        </div>
      ) : (
        <div className="converter-workspace">
          <div className="file-strip">
            <div>
              <span className="file-strip__badge">CSV</span>
              <span className="file-strip__name">{state.fileName}</span>
              <span className="file-strip__meta">
                {state.parsed.rows.length} source{" "}
                {state.parsed.rows.length === 1 ? "row" : "rows"}
              </span>
            </div>
            <button className="text-button" type="button" onClick={reset}>
              Start over
            </button>
          </div>

          <div className="mapping-panel" aria-labelledby="mapping-title">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Column matching</p>
                <h3 id="mapping-title">Tell us what each column means</h3>
              </div>
              {state.needsConfirmation.length > 0 ? (
                <span className="review-badge">Please review</span>
              ) : (
                <span className="matched-badge">Matched</span>
              )}
            </div>

            <div className="form-grid form-grid--mapping">
              <label>
                <span>Date column</span>
                <select
                  aria-label="Date column"
                  value={state.mapping.date}
                  onChange={(event) =>
                    updateMapping({ date: event.target.value })
                  }
                >
                  {state.parsed.headers.map((header) => (
                    <option key={header} value={header}>
                      {header}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>Description column</span>
                <select
                  aria-label="Description column"
                  value={state.mapping.description}
                  onChange={(event) =>
                    updateMapping({ description: event.target.value })
                  }
                >
                  {state.parsed.headers.map((header) => (
                    <option key={header} value={header}>
                      {header}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>Amount layout</span>
                <select
                  aria-label="Amount layout"
                  value={state.mapping.amountMode}
                  onChange={(event) =>
                    updateMapping({
                      amountMode: event.target.value as ColumnMapping["amountMode"],
                    })
                  }
                >
                  <option value="single">One signed amount column</option>
                  <option value="split">Separate debit and credit</option>
                </select>
              </label>

              {state.mapping.amountMode === "single" ? (
                <label>
                  <span>Amount column</span>
                  <select
                    aria-label="Amount column"
                    value={state.mapping.amount}
                    onChange={(event) =>
                      updateMapping({ amount: event.target.value })
                    }
                  >
                    {state.parsed.headers.map((header) => (
                      <option key={header} value={header}>
                        {header}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <>
                  <label>
                    <span>Debit column</span>
                    <select
                      aria-label="Debit column"
                      value={state.mapping.debit}
                      onChange={(event) =>
                        updateMapping({ debit: event.target.value })
                      }
                    >
                      {state.parsed.headers.map((header) => (
                        <option key={header} value={header}>
                          {header}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Credit column</span>
                    <select
                      aria-label="Credit column"
                      value={state.mapping.credit}
                      onChange={(event) =>
                        updateMapping({ credit: event.target.value })
                      }
                    >
                      {state.parsed.headers.map((header) => (
                        <option key={header} value={header}>
                          {header}
                        </option>
                      ))}
                    </select>
                  </label>
                </>
              )}

              <label>
                <span>Date format</span>
                <select
                  aria-label="Date format"
                  value={state.mapping.dateOrder}
                  onChange={(event) =>
                    updateMapping({
                      dateOrder: event.target.value as ColumnMapping["dateOrder"],
                    })
                  }
                >
                  <option value="mdy">MM / DD / YYYY</option>
                  <option value="dmy">DD / MM / YYYY</option>
                  <option value="ymd">YYYY / MM / DD</option>
                </select>
              </label>
            </div>
          </div>

          <div className="results-panel" aria-labelledby="preview-title">
            <div className="result-summary" aria-live="polite">
              <div className="result-summary__primary">
                <span className="status-dot status-dot--good" />
                <strong>
                  {normalization.transactions.length} ready to convert
                </strong>
              </div>
              {invalidRowCount > 0 ? (
                <div className="result-summary__secondary">
                  <span className="status-dot status-dot--alert" />
                  <span>
                    {invalidRowCount}{" "}
                    {invalidRowCount === 1 ? "row needs" : "rows need"} attention
                  </span>
                </div>
              ) : (
                <span className="result-summary__secondary">
                  All rows look good
                </span>
              )}
            </div>

            <div className="table-wrap">
              <table>
                <caption id="preview-title">Transaction preview</caption>
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Description</th>
                    <th scope="col">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {normalization.transactions.slice(0, 5).map((transaction) => (
                    <tr key={`${transaction.rowNumber}-${transaction.fitId}`}>
                      <td>{visibleDate(transaction.date)}</td>
                      <td>{transaction.description}</td>
                      <td
                        className={
                          transaction.amount.startsWith("-")
                            ? "amount-negative"
                            : "amount-positive"
                        }
                      >
                        {transaction.amount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {normalization.issues.length > 0 ? (
              <div className="issue-list">
                <div className="issue-list__heading">
                  <strong>File notes</strong>
                  <span>
                    {errorIssues.length} errors · {warningIssues.length} warnings
                  </span>
                </div>
                <ul>
                  {normalization.issues.slice(0, 8).map((rowIssue, index) => (
                    <li
                      key={`${rowIssue.rowNumber}-${rowIssue.code}-${index}`}
                      className={`issue issue--${rowIssue.severity}`}
                    >
                      <span>Row {rowIssue.rowNumber}</span>
                      {rowIssue.message}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div className="account-panel" aria-labelledby="account-title">
            <div className="section-heading">
              <div>
                <p className="eyebrow">QBO details</p>
                <h3 id="account-title">Set the destination account</h3>
              </div>
            </div>

            <div className="form-grid">
              <label>
                <span>Account type</span>
                <select
                  aria-label="Account type"
                  value={account.kind}
                  onChange={(event) =>
                    updateAccount({
                      kind: event.target.value as AccountConfig["kind"],
                    })
                  }
                >
                  <option value="bank">Bank account</option>
                  <option value="credit-card">Credit card</option>
                </select>
              </label>

              {account.kind === "bank" ? (
                <label>
                  <span>Bank account type</span>
                  <select
                    aria-label="Bank account type"
                    value={account.bankType}
                    onChange={(event) =>
                      updateAccount({
                        bankType: event.target
                          .value as AccountConfig["bankType"],
                      })
                    }
                  >
                    <option value="CHECKING">Checking</option>
                    <option value="SAVINGS">Savings</option>
                  </select>
                </label>
              ) : null}

              <label>
                <span>Currency</span>
                <select
                  aria-label="Currency"
                  value={account.currency}
                  onChange={(event) =>
                    updateAccount({
                      currency: event.target.value as CurrencyCode,
                    })
                  }
                >
                  {(["USD", "CAD", "GBP", "EUR"] as CurrencyCode[]).map(
                    (currency) => (
                      <option key={currency} value={currency}>
                        {currency}
                      </option>
                    ),
                  )}
                </select>
              </label>

              <label className="form-field--wide">
                <span>Account identifier</span>
                <input
                  aria-label="Account identifier"
                  value={account.accountId}
                  placeholder="e.g. checking-4421"
                  maxLength={64}
                  onChange={(event) =>
                    updateAccount({ accountId: event.target.value })
                  }
                />
                <small>
                  A local label is enough. Do not enter online banking credentials.
                </small>
              </label>
            </div>

            {account.kind === "bank" ? (
              <details className="advanced-options">
                <summary>Advanced bank options</summary>
                <div className="form-grid">
                  <label>
                    <span>Bank identifier</span>
                    <input
                      aria-label="Bank identifier"
                      value={account.bankId}
                      maxLength={32}
                      onChange={(event) =>
                        updateAccount({ bankId: event.target.value })
                      }
                    />
                  </label>
                  <label>
                    <span>QuickBooks institution ID</span>
                    <input
                      aria-label="QuickBooks institution ID"
                      value={account.intuBid}
                      placeholder="Optional"
                      maxLength={32}
                      onChange={(event) =>
                        updateAccount({ intuBid: event.target.value })
                      }
                    />
                  </label>
                </div>
              </details>
            ) : null}
          </div>

          <div className="download-panel">
            {invalidRowCount > 0 ? (
              <label className="confirmation">
                <input
                  type="checkbox"
                  checked={partialConfirmed}
                  onChange={(event) =>
                    setPartialConfirmed(event.target.checked)
                  }
                />
                <span>
                  Exclude {invalidRowCount} invalid{" "}
                  {invalidRowCount === 1 ? "row" : "rows"} from this QBO file
                </span>
              </label>
            ) : null}
            <div className="download-panel__actions">
              <div className="privacy-note">
                <span className="privacy-note__lock" aria-hidden="true">
                  ·
                </span>
                <span>
                  Generated in your browser
                  <small>No upload. Nothing stored.</small>
                </span>
              </div>
              <button
                className="button button--download"
                type="button"
                disabled={!canDownload}
                onClick={handleDownload}
              >
                Download QBO
                <span aria-hidden="true">↓</span>
              </button>
            </div>
            {downloadError ? (
              <p className="inline-alert" role="alert">
                {downloadError}
              </p>
            ) : null}
          </div>
        </div>
      )}
    </section>
  );
}
