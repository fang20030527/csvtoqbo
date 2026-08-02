# csvtoqbo Product Design

Date: 2026-08-02

## Summary

csvtoqbo is an English-language, browser-based converter for users in North
America and Europe. It converts bank and credit-card transaction CSV files into
QuickBooks-compatible QBO files. The first release is free, requires no account,
and performs all file processing locally in the browser.

The primary product promise is:

> Turn bank CSVs into QuickBooks-ready files.

Supporting trust message:

> Private by design. Your file never leaves your browser.

## Goals

- Let a new user begin by dropping a CSV into the first screen.
- Support both bank-account and credit-card transaction exports.
- Automatically identify common CSV columns while keeping the mapping editable.
- Produce a valid, downloadable QBO file without sending transaction data to a
  server.
- Make errors understandable and recoverable without forcing another upload.
- Work well on desktop and mobile and remain keyboard and screen-reader
  accessible.
- Ship as a public online converter built with Next.js, TypeScript, and pnpm.

## Non-goals for the First Release

- User accounts, subscriptions, payments, or saved conversion history.
- Server-side file processing or persistent storage.
- Invoices, bills, journal entries, payroll, or non-transaction accounting
  records.
- Direct connections to banks or QuickBooks.
- Batch conversion of multiple files.
- Automatic categorization or chart-of-accounts mapping.

## Audience

The primary users are QuickBooks users, bookkeepers, small-business operators,
and accountants in the United States, Canada, the United Kingdom, and Europe
who receive transaction data as CSV but need a QBO file for import.

## Chosen Product Approach

The product uses a progressive single-screen converter. The upload area is the
main first-screen action. Mapping, validation, preview, account details, and
download controls appear inside the same converter card only after they become
relevant.

This approach was selected over:

- A multi-page or multi-step wizard, which provides more explicit guidance but
  adds clicks and makes a small conversion task feel heavy.
- A template-first flow, which can be predictable for repeat users but forces a
  choice before users can begin.

## Brand and Visual Direction

The brand name is written as **csvtoqbo**.

The visual direction is a refined, trustworthy financial utility rather than a
generic software dashboard:

- Warm off-white background.
- Deep ink green for primary text, controls, and trust cues.
- Coral red used sparingly for the main action and important highlights.
- Editorial display typography paired with a highly legible sans-serif body
  face.
- Subtle paper-like texture, precise borders, and restrained motion.
- No stock imagery is required; typography, layout, and product interaction
  carry the design.

The interface and all product copy are in English.

## Page Structure

### Header

- Lowercase `csvtoqbo` wordmark.
- Links to “How it works” and “FAQ”.
- Compact trust statement: “Private · No sign-up”.

### First Viewport

On desktop, the first viewport uses two asymmetric columns:

- The left side contains the primary headline, one short supporting paragraph,
  privacy reassurance, and supported account types.
- The right side contains a large drag-and-drop converter card.

On mobile, the headline and reassurance appear above the converter card.

The converter starts in an upload state with:

- Drag-and-drop target.
- “Choose CSV file” action.
- Accepted file type and 10 MB limit.
- A concise note that processing happens in the browser.

### Supporting Content

Below the converter, three short sections explain:

1. Private by design.
2. Smart column matching.
3. Works with bank and credit-card CSVs.

An FAQ answers:

- What is a QBO file?
- Does csvtoqbo upload or store my data?
- Which CSV columns are supported?
- Does it work for credit cards?
- Which currencies are supported?
- What should I do if a column is not detected correctly?

The footer includes a trademark clarification that QuickBooks is a trademark of
Intuit Inc. and csvtoqbo is not affiliated with Intuit.

## Converter Interaction

### 1. Upload

The user drops or chooses one `.csv` file. The app rejects unsupported file
types, empty files, and files larger than 10 MB with an inline explanation.

### 2. Parse and Detect

The browser parses the CSV and detects:

- Delimiter and header row.
- Date column and likely date format.
- Description, payee, or memo column.
- A single signed amount column, or separate debit and credit columns.

Detection uses header-name scoring combined with sample-value inspection. It
never prevents manual correction.

### 3. Confirm Mapping

The expanded converter card shows editable selectors for:

- Date.
- Description.
- Amount mode: one signed column or separate debit and credit columns.
- Amount, or debit and credit fields as appropriate.

The user also supplies:

- Account kind: Bank or Credit Card.
- Bank subtype: Checking or Savings, shown only when Bank is selected.
- Currency: USD, CAD, GBP, or EUR.
- Account identifier. This is a local identifier for the QBO file and does not
  need to be a full real account number.

For bank accounts, an “Advanced options” disclosure contains an editable bank
identifier and uses `000000000` as the local-only default. A separate optional
QuickBooks institution ID is emitted as `INTU.BID` only when the user supplies
one. Credit-card output does not request or emit a bank identifier. The flow
never requests online-banking credentials.

### 4. Normalize and Validate

Each parsed row becomes a normalized transaction with:

- Posting date.
- Description.
- Signed decimal amount.
- Deterministic FITID.
- Original source-row number.
- Validation status.

The deterministic FITID is derived from stable normalized transaction fields
and a same-file occurrence index, so repeated exports of the same input produce
the same identifiers while truly repeated rows remain individually importable.

Validation detects:

- Missing or unparseable dates.
- Missing or unparseable amounts.
- Rows where separate debit and credit values conflict.
- Empty transactions.
- Exact repeated source rows.

### 5. Preview

The converter shows:

- Total parsed rows.
- Valid transaction count.
- Rows requiring attention.
- A preview of the first valid transactions.
- A compact problem list with source-row numbers and reasons.

Changing a field mapping or account option recalculates the preview immediately.
The original uploaded file remains available in memory during correction.

### 6. Download

Download is enabled when at least one valid transaction exists and all required
account options are present. The generated file uses the `.qbo` extension and a
descriptive filename based on the source file.

If invalid rows remain, the interface clearly states that they will not be
included and requires an explicit confirmation before generating a partial
file.

The user can reset the converter and choose another file. Refreshing or closing
the page clears all transaction data.

## QBO Output

The generator produces QuickBooks Web Connect content using the OFX 1.02 SGML
structure expected by QBO imports.

The file includes:

- Required OFX headers.
- Sign-on response information.
- Currency code.
- Bank or credit-card statement message set.
- Account kind, bank subtype where applicable, local account identifier, and
  bank identifier where applicable.
- Transaction start and end dates.
- One statement transaction per valid normalized row.
- Transaction type, posting date, amount, FITID, and description fields.
- Ledger balance only when the source data provides a reliable closing balance;
  otherwise no invented balance is emitted.

Descriptions and identifiers are sanitized and encoded so special characters do
not break the file structure. No credentials, source filename paths, or browser
metadata are written into the QBO output.

## Technical Architecture

The application uses:

- Next.js App Router.
- React and TypeScript.
- pnpm for dependency management.
- Client components only where browser file access and converter state require
  them.

There is no API route for transaction conversion, no database, and no
authentication system.

The conversion domain is divided into focused modules:

- `csv-parser`: reads CSV text into headers and source rows.
- `column-detector`: scores and suggests field mappings.
- `transaction-normalizer`: converts mapped rows into typed transactions.
- `transaction-validator`: returns row-specific issues without mutating input.
- `qbo-generator`: serializes valid normalized transactions into QBO text.
- `file-download`: creates and revokes the browser object URL.
- UI components: upload, mapping, preview, issue list, account options, and
  download action.

The UI consumes typed module results and does not contain QBO serialization
rules. The generator does not depend on React or browser APIs, which keeps it
independently testable.

## State and Privacy

- Raw CSV text and parsed transactions exist only in browser memory.
- No CSV content, transaction values, account identifier, or generated QBO
  content is sent over the network.
- No conversion history is stored in local storage.
- Basic page analytics may be added only if they do not capture file contents,
  mapped values, account identifiers, or generated output.
- The privacy statement is visible before file selection.

## Error Handling

Errors remain inside the converter card and preserve recoverable state.

- Unsupported, empty, or oversized file: explain the issue and keep the upload
  action available.
- CSV parse failure: show the likely cause and allow a different file.
- Ambiguous detection: highlight the field selector that needs confirmation.
- Invalid rows: identify source row and reason.
- Zero valid rows: disable download and explain what must change.
- Partial validity: display included and excluded counts and require explicit
  confirmation before excluding bad rows.
- Unexpected generator failure: retain parsed data and offer retry or reset.

No routine data problem uses a full-screen modal or discards the upload.

## Accessibility and Responsive Behavior

- Every file, select, input, and button control has a programmatic label.
- Drag-and-drop always has an equivalent keyboard-accessible file button.
- Focus states are obvious and meet contrast requirements.
- Status changes and validation summaries are announced through an accessible
  live region without reading the whole preview table.
- Color is not the only indicator of validity.
- Tables can scroll horizontally on narrow screens without widening the page.
- Motion respects `prefers-reduced-motion`.

## Testing and Acceptance

### Unit Tests

- CSV parsing for comma, semicolon, and tab delimiters.
- Column detection across common English banking header names.
- Date parsing for ISO, US, and day-first formats.
- Signed-amount and debit/credit normalization.
- Stable FITID generation, including duplicate occurrence handling.
- QBO serialization for bank and credit-card accounts.
- Character sanitization and date-range generation.

### Fixture Coverage

Fixtures include:

- One signed `Amount` column.
- Separate `Debit` and `Credit` columns.
- USD, CAD, GBP, and EUR currencies.
- Negative values and parenthesized negative values.
- Quoted descriptions containing commas and non-ASCII characters.
- Missing fields, repeated rows, and invalid dates.

### Interaction Tests

- Upload by picker and drag-and-drop.
- Automatic suggestions and manual mapping override.
- Live preview recalculation.
- Disabled and enabled download states.
- Partial-file confirmation.
- Reset behavior.

### Release Acceptance

- A user can reach file selection without registration or an introductory
  modal.
- The browser makes no network request containing transaction or account data.
- Valid bank and credit-card fixtures generate QBO downloads.
- The production Next.js build completes successfully.
- The page remains usable at common mobile and desktop widths.
- The public deployment loads directly into the converter.
