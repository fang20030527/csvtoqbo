# SEO Content Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand the csvtoqbo landing page to at least 1,200 useful visible words with a conversion guide, a qualified alternatives comparison, and 12 long-tail FAQ answers while keeping the converter behavior unchanged.

**Architecture:** Add two server-rendered presentational components for the explanatory and comparison sections, keep FAQ data in the existing FAQ component, and compose everything from `app/page.tsx`. Reuse the global design system in `app/globals.css`; add unit coverage for each content component and rendered-HTML acceptance coverage for section presence and the minimum word count.

**Tech Stack:** Next.js 16, React 19, TypeScript 5.9, Vitest, Testing Library, Node test runner, vinext, CSS.

## Global Constraints

- The rendered page must contain at least 1,200 visible English words.
- The 250–300 word guide must use `convert CSV to QBO` and close variants naturally, never as a keyword list.
- The comparison must describe categories, not named competitors, and qualify behavior that varies by tool.
- Product claims are limited to behavior already implemented in this repository.
- Keep the hero, converter behavior, upload flow, metadata, QBO generation, calls to action, and header navigation unchanged.
- Do not add FAQ JSON-LD, images, third-party packages, analytics, or new navigation items.
- Use semantic headings, native table markup, and native `<details>`/`<summary>` controls.
- The comparison may scroll horizontally inside its own container on small screens; the page itself must not overflow horizontally.

## File Structure

- Create `app/components/ConversionGuide.tsx`: owns the 250–300 word explanation and its semantic section markup.
- Create `app/components/AlternativesComparison.tsx`: owns qualified comparison data, semantic table markup, and scope note.
- Modify `app/components/Faq.tsx`: owns the complete 12-question FAQ data and existing disclosure rendering.
- Modify `app/page.tsx`: imports and composes the two new sections in the approved order.
- Modify `app/globals.css`: styles both sections and their tablet/mobile behavior using existing tokens.
- Create `tests/components/ConversionGuide.test.tsx`: checks the guide's heading, phrase coverage, and three-part structure.
- Create `tests/components/AlternativesComparison.test.tsx`: checks accessible table semantics, categories, and qualification copy.
- Create `tests/components/Faq.test.tsx`: checks all 12 native FAQ disclosures and substantive answers.
- Modify `tests/rendered-html.test.mjs`: checks final section order/content and enforces the 1,200-word floor.

---

### Task 1: Conversion Guide Content Component

**Files:**
- Create: `app/components/ConversionGuide.tsx`
- Create: `tests/components/ConversionGuide.test.tsx`

**Interfaces:**
- Consumes: existing global classes `eyebrow` and the server-component React runtime.
- Produces: `export function ConversionGuide(): React.JSX.Element`, later imported by `app/page.tsx`; stable IDs/classes `conversion-guide-title`, `conversion-guide`, `conversion-guide__intro`, and `conversion-guide__copy` for accessibility and styling.

- [ ] **Step 1: Write the failing component test**

Create `tests/components/ConversionGuide.test.tsx`:

```tsx
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ConversionGuide } from "@/app/components/ConversionGuide";

describe("ConversionGuide", () => {
  it("explains CSV-to-QBO conversion in three useful sections", () => {
    const { container } = render(<ConversionGuide />);

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Convert CSV to QBO without uploading financial data",
      }),
    ).toBeInTheDocument();
    expect(container).toHaveTextContent(/CSV to QuickBooks/i);
    expect(container).toHaveTextContent(/bank CSV to a QBO file/i);

    const articles = container.querySelectorAll("article");
    expect(articles).toHaveLength(3);
    expect(
      within(articles[0]).getByRole("heading", { name: "Why QBO is different" }),
    ).toBeInTheDocument();
    expect(
      within(articles[1]).getByRole("heading", { name: "A private conversion workflow" }),
    ).toBeInTheDocument();
    expect(
      within(articles[2]).getByRole("heading", { name: "Built for transaction exports" }),
    ).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the focused test and verify that it fails**

Run:

```bash
pnpm vitest run tests/components/ConversionGuide.test.tsx
```

Expected: FAIL because `@/app/components/ConversionGuide` does not exist.

- [ ] **Step 3: Implement the server-rendered guide**

Create `app/components/ConversionGuide.tsx`:

```tsx
const guideSections = [
  {
    number: "01",
    title: "Why QBO is different",
    body: "A CSV is a flexible spreadsheet-style export: it stores rows and columns, but it does not describe a QuickBooks bank statement. A QBO file uses the QuickBooks Web Connect format to package dates, descriptions, signed amounts, account details, and stable transaction identifiers. Converting the bank CSV to a QBO file gives QuickBooks the structured statement data it expects instead of asking you to rebuild every transaction by hand.",
  },
  {
    number: "02",
    title: "A private conversion workflow",
    body: "csvtoqbo reads the selected file locally in your browser. It suggests likely date, description, amount, debit, and credit columns, then keeps every choice editable. Before the QBO download is created, you can review normalized transactions and see which source rows need attention. Because the conversion happens on this device, you can move from CSV to QuickBooks without sending transaction values or account identifiers to our server.",
  },
  {
    number: "03",
    title: "Built for transaction exports",
    body: "Use a bank or credit-card CSV that includes a transaction date, a description or payee, and either one signed amount column or separate debit and credit columns. Choose the matching date order, account type, and currency, then correct any suggested mapping before download. The result is a QBO statement file for a checking, savings, or credit-card account—not an invoice, journal-entry, payroll, or direct bank-feed import.",
  },
];

export function ConversionGuide() {
  return (
    <section
      className="conversion-guide"
      aria-labelledby="conversion-guide-title"
    >
      <div className="conversion-guide__intro">
        <p className="eyebrow">CSV and QBO, explained</p>
        <h2 id="conversion-guide-title">
          Convert CSV to QBO without uploading financial data
        </h2>
        <p>
          A focused CSV-to-QBO converter helps turn a familiar transaction
          export into an import-ready QuickBooks statement while keeping the
          original file under your control.
        </p>
      </div>

      <div className="conversion-guide__copy">
        {guideSections.map(({ number, title, body }) => (
          <article key={title}>
            <span aria-hidden="true">{number}</span>
            <div>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run the focused test and lint**

Run:

```bash
pnpm vitest run tests/components/ConversionGuide.test.tsx
pnpm lint
```

Expected: the focused test passes and ESLint exits with status 0.

- [ ] **Step 5: Commit the component and test**

```bash
git add app/components/ConversionGuide.tsx tests/components/ConversionGuide.test.tsx
git commit -m "feat: add CSV to QBO conversion guide"
```

---

### Task 2: Qualified Alternatives Comparison Component

**Files:**
- Create: `app/components/AlternativesComparison.tsx`
- Create: `tests/components/AlternativesComparison.test.tsx`

**Interfaces:**
- Consumes: existing global class `eyebrow` and static comparison rows defined in the component.
- Produces: `export function AlternativesComparison(): React.JSX.Element`, later imported by `app/page.tsx`; accessible section ID `alternatives-title`; table classes rooted at `comparison-table`.

- [ ] **Step 1: Write the failing accessible-table test**

Create `tests/components/AlternativesComparison.test.tsx`:

```tsx
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AlternativesComparison } from "@/app/components/AlternativesComparison";

describe("AlternativesComparison", () => {
  it("compares four workflow categories without universal competitor claims", () => {
    render(<AlternativesComparison />);

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Why choose csvtoqbo over alternatives?",
      }),
    ).toBeInTheDocument();

    const table = screen.getByRole("table", {
      name: "CSV to QBO conversion workflow comparison",
    });
    const tableScope = within(table);
    expect(tableScope.getByRole("columnheader", { name: "csvtoqbo" })).toBeInTheDocument();
    expect(
      tableScope.getByRole("columnheader", { name: "Manual CSV preparation" }),
    ).toBeInTheDocument();
    expect(
      tableScope.getByRole("columnheader", { name: "Upload-based online tools" }),
    ).toBeInTheDocument();
    expect(
      tableScope.getByRole("columnheader", { name: "Desktop or paid tools" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/features and policies vary by tool/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the focused test and verify that it fails**

Run:

```bash
pnpm vitest run tests/components/AlternativesComparison.test.tsx
```

Expected: FAIL because `@/app/components/AlternativesComparison` does not exist.

- [ ] **Step 3: Implement the comparison data and semantic table**

Create `app/components/AlternativesComparison.tsx`:

```tsx
const comparisonRows = [
  {
    label: "Where the file is processed",
    csvtoqbo: "Locally in your browser; transaction data stays on this device",
    manual: "On your device, with each field prepared by hand",
    online: "Typically uploaded for remote processing",
    desktop: "Often on the installed device; cloud features vary",
  },
  {
    label: "Setup",
    csvtoqbo: "No account, installation, or template required",
    manual: "Requires spreadsheet edits and knowledge of the target format",
    online: "May require an account, email address, or usage limits",
    desktop: "Requires installation, licensing, and initial configuration",
  },
  {
    label: "Column handling",
    csvtoqbo: "Suggests mappings and lets you correct every choice",
    manual: "Every date, description, and amount rule is managed manually",
    online: "Automatic or template-based mapping varies by service",
    desktop: "Often offers reusable or advanced mapping tools",
  },
  {
    label: "Bank and card output",
    csvtoqbo: "Creates QBO statements for bank and credit-card accounts",
    manual: "Needs a separate process to build a valid QBO statement",
    online: "Supported account types depend on the service",
    desktop: "Commonly supported, with exact formats varying by product",
  },
  {
    label: "Review before download",
    csvtoqbo: "Shows mapped transactions and source rows needing attention",
    manual: "Depends on the checks you build into the spreadsheet",
    online: "Preview and correction options vary by service",
    desktop: "Often included, with workflow complexity varying by product",
  },
  {
    label: "Cost and best fit",
    csvtoqbo: "Free for quick, private, single-file conversion",
    manual: "No software fee, but requires more time and format knowledge",
    online: "Free tiers, subscriptions, and per-file pricing are all common",
    desktop: "Usually best for licensed, recurring, or advanced workflows",
  },
];

export function AlternativesComparison() {
  return (
    <section className="alternatives" aria-labelledby="alternatives-title">
      <div className="alternatives__intro">
        <div>
          <p className="eyebrow">Choose the right workflow</p>
          <h2 id="alternatives-title">
            Why choose csvtoqbo over alternatives?
          </h2>
        </div>
        <p>
          The best way to convert a CSV file for QuickBooks depends on how often
          you do it, how much control you need, and whether the file may leave
          your device. csvtoqbo is designed for a fast, private conversion with
          an editable preview before download.
        </p>
      </div>

      <div className="comparison-table-wrap" tabIndex={0}>
        <table className="comparison-table">
          <caption className="visually-hidden">
            CSV to QBO conversion workflow comparison
          </caption>
          <thead>
            <tr>
              <th scope="col">Compare</th>
              <th scope="col">csvtoqbo</th>
              <th scope="col">Manual CSV preparation</th>
              <th scope="col">Upload-based online tools</th>
              <th scope="col">Desktop or paid tools</th>
            </tr>
          </thead>
          <tbody>
            {comparisonRows.map(({ label, csvtoqbo, manual, online, desktop }) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{csvtoqbo}</td>
                <td>{manual}</td>
                <td>{online}</td>
                <td>{desktop}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="alternatives__note">
        These categories describe typical workflows; features and policies vary
        by tool. Manual preparation may suit one-off custom edits, while
        installed software can be a better fit for recurring batches, direct
        connections, or accounting tasks outside csvtoqbo&apos;s single-file
        conversion scope.
      </p>
    </section>
  );
}
```

- [ ] **Step 4: Run the focused test and lint**

Run:

```bash
pnpm vitest run tests/components/AlternativesComparison.test.tsx
pnpm lint
```

Expected: the focused test passes and ESLint exits with status 0.

- [ ] **Step 5: Commit the component and test**

```bash
git add app/components/AlternativesComparison.tsx tests/components/AlternativesComparison.test.tsx
git commit -m "feat: add converter alternatives comparison"
```

---

### Task 3: Twelve-Question Long-Tail FAQ

**Files:**
- Modify: `app/components/Faq.tsx:1-60`
- Create: `tests/components/Faq.test.tsx`

**Interfaces:**
- Consumes: no runtime data; continues to use the existing FAQ CSS classes.
- Produces: the existing `Faq` export with exactly 12 native `<details>` elements and stable, user-facing question text consumed by the rendered-HTML acceptance test.

- [ ] **Step 1: Write the failing FAQ coverage test**

Create `tests/components/Faq.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Faq } from "@/app/components/Faq";

const expectedQuestions = [
  "What is a QBO file?",
  "How do I convert CSV to QBO?",
  "Can I convert CSV to QBO for free?",
  "Can QuickBooks import a CSV file directly?",
  "Which CSV columns are required?",
  "Are separate debit and credit columns supported?",
  "Which date formats are supported?",
  "Does it work for bank and credit-card accounts?",
  "Which currencies are supported?",
  "Is my financial data uploaded or stored?",
  "What if a column is detected incorrectly?",
  "How do I import the downloaded QBO file into QuickBooks?",
];

describe("Faq", () => {
  it("renders twelve long-tail questions as native disclosures", () => {
    const { container } = render(<Faq />);

    expect(container.querySelectorAll("details")).toHaveLength(12);
    expect(container.querySelectorAll("summary")).toHaveLength(12);
    for (const question of expectedQuestions) {
      expect(screen.getByText(question)).toBeInTheDocument();
    }
    expect(container).toHaveTextContent(/MM\/DD\/YYYY/);
    expect(container).toHaveTextContent(/USD, CAD, GBP, and EUR/);
    expect(container).toHaveTextContent(/not sent to a server/);
  });
});
```

- [ ] **Step 2: Run the focused test and verify that it fails**

Run:

```bash
pnpm vitest run tests/components/Faq.test.tsx
```

Expected: FAIL because the current FAQ contains only six disclosures and does not include the new long-tail questions.

- [ ] **Step 3: Replace the FAQ data with the approved 12 substantive answers**

Replace `app/components/Faq.tsx` with:

```tsx
const questions = [
  {
    question: "What is a QBO file?",
    answer:
      "A QBO file is a QuickBooks Web Connect statement file based on the OFX format. It carries bank or credit-card account details plus structured transactions such as posting dates, descriptions, amounts, and identifiers. Unlike a general spreadsheet, it is designed so supported QuickBooks products can recognize the data as a financial statement import.",
  },
  {
    question: "How do I convert CSV to QBO?",
    answer:
      "Choose or drop your bank CSV into csvtoqbo, then confirm the suggested date, description, and amount columns. Select the date order, account type, currency, and a local account identifier. Review the normalized transaction preview and correct any rows that need attention. When the required details are complete, download the generated QBO file and use your QuickBooks product's statement-import workflow.",
  },
  {
    question: "Can I convert CSV to QBO for free?",
    answer:
      "Yes. csvtoqbo provides free, in-browser conversion with no account or installation. The current tool is intended for one CSV file at a time, so it is a practical option for occasional bank or credit-card statement imports. Your own bank and QuickBooks access may have separate requirements, but csvtoqbo does not charge to create the QBO download.",
  },
  {
    question: "Can QuickBooks import a CSV file directly?",
    answer:
      "CSV import options differ across QuickBooks products, editions, regions, and data types. Some workflows accept certain lists or transaction layouts, while bank-statement imports may expect a QBO Web Connect file. If your available import screen does not accept the bank CSV you have, converting it to QBO can provide the structured statement format that workflow expects. Check the options shown in your specific QuickBooks version.",
  },
  {
    question: "Which CSV columns are required?",
    answer:
      "Each usable transaction needs a date, a description or payee, and an amount. The amount can come from one signed column or from separate debit and credit columns. csvtoqbo suggests matches for common English banking headers, but the headers do not need exact names because you can select the correct source column manually before generating the file.",
  },
  {
    question: "Are separate debit and credit columns supported?",
    answer:
      "Yes. Choose the separate debit and credit option when your bank export does not use one signed amount column. csvtoqbo calculates the signed transaction value from those two fields and flags rows where both sides conflict or the value cannot be read. You can inspect the result in the preview before any QBO file is downloaded.",
  },
  {
    question: "Which date formats are supported?",
    answer:
      "The converter supports numeric year-month-day, month-day-year, and day-month-year dates using slashes, hyphens, or periods. It also recognizes common English month-name dates such as January 5, 2026 or 5 January 2026. Select MM/DD/YYYY, DD/MM/YYYY, or YYYY/MM/DD to resolve ambiguous numeric dates, then confirm the normalized dates in the transaction preview.",
  },
  {
    question: "Does it work for bank and credit-card accounts?",
    answer:
      "Yes. For a bank export, choose Bank account and then Checking or Savings. For a card export, choose Credit card so the generator creates the corresponding QBO statement structure. csvtoqbo converts transaction statements only; it does not create invoices, bills, journal entries, payroll records, or a live connection to the financial institution.",
  },
  {
    question: "Which currencies are supported?",
    answer:
      "csvtoqbo currently supports USD, CAD, GBP, and EUR. Choose the currency that matches the source account before downloading because the code is written into the QBO statement. The converter does not exchange currencies or recalculate transaction amounts, so every row should already use the selected account currency.",
  },
  {
    question: "Is my financial data uploaded or stored?",
    answer:
      "No. The selected CSV is parsed and converted locally by the browser on this device. Its contents, transaction values, mappings, and account identifier are not sent to a server or saved in browser storage. The working data remains in memory while you review the file and is cleared when you reset, refresh, or close the page.",
  },
  {
    question: "What if a column is detected incorrectly?",
    answer:
      "Use the column selectors above the preview to choose the correct date, description, amount, debit, or credit field. You can also change the amount mode and date order. csvtoqbo recalculates the preview immediately and lists source rows with missing or unreadable values, so you can verify the mapping before excluding invalid rows or downloading the QBO file.",
  },
  {
    question: "How do I import the downloaded QBO file into QuickBooks?",
    answer:
      "Save the QBO file, open the bank-statement or Web Connect import area available in your QuickBooks product, and select the downloaded file. You may be asked to associate it with an existing account or create an account before reviewing transactions. Menu names and supported import paths vary by product and version, so follow the prompts and documentation for the QuickBooks edition you use.",
  },
];

export function Faq() {
  return (
    <section className="faq" id="faq" aria-labelledby="faq-title">
      <div className="faq__intro">
        <p className="eyebrow">Good to know</p>
        <h2 id="faq-title">Questions before you drop a file?</h2>
        <p>
          The converter is deliberately focused. Here is what it accepts, how
          the private workflow behaves, and what to expect when you move the
          downloaded statement into QuickBooks.
        </p>
      </div>

      <div className="faq__list">
        {questions.map(({ question, answer }, index) => (
          <details key={question}>
            <summary>
              <span>{String(index + 1).padStart(2, "0")}</span>
              {question}
              <i aria-hidden="true">+</i>
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run the FAQ test and all unit tests**

Run:

```bash
pnpm vitest run tests/components/Faq.test.tsx
pnpm test:unit
```

Expected: the focused FAQ test passes; the full Vitest suite passes with no failures.

- [ ] **Step 5: Commit the expanded FAQ**

```bash
git add app/components/Faq.tsx tests/components/Faq.test.tsx
git commit -m "feat: expand CSV to QBO FAQ"
```

---

### Task 4: Page Composition, Styling, and Rendered Acceptance Coverage

**Files:**
- Modify: `app/page.tsx:1-3,76-92,198-202`
- Modify: `app/globals.css:913-940,1104-1170,1305-1550`
- Modify: `tests/rendered-html.test.mjs:1-47`

**Interfaces:**
- Consumes: `ConversionGuide` and `AlternativesComparison` exports created in Tasks 1 and 2; the 12 stable FAQ questions created in Task 3; existing CSS variables and `visually-hidden` utility.
- Produces: the approved rendered section order, responsive styling rooted at `.conversion-guide` and `.alternatives`, and `visibleMainWordCount(html: string): number` in the acceptance test.

- [ ] **Step 1: Add failing rendered-page acceptance assertions**

Add this helper after `render()` in `tests/rendered-html.test.mjs`:

```js
function visibleMainWordCount(html) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? "";
  const text = main
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(?:amp|nbsp|quot|#39);/g, " ");

  return text.match(/\b[A-Za-z]+(?:[’'][A-Za-z]+)*\b/g)?.length ?? 0;
}
```

Add these assertions after the H1 assertion and before the existing converter assertion:

```js
  assert.match(
    html,
    /Convert CSV to QBO without uploading financial data/,
  );
  assert.match(
    html,
    /CSV to QuickBooks without sending\s+transaction values/,
  );
  assert.match(html, /Why choose csvtoqbo over alternatives\?/);
  assert.match(html, /Manual CSV preparation/);
  assert.match(html, /Upload-based online tools/);
  assert.match(html, /Desktop or paid tools/);

  const faqQuestions = [
    "What is a QBO file?",
    "How do I convert CSV to QBO?",
    "Can I convert CSV to QBO for free?",
    "Can QuickBooks import a CSV file directly?",
    "Which CSV columns are required?",
    "Are separate debit and credit columns supported?",
    "Which date formats are supported?",
    "Does it work for bank and credit-card accounts?",
    "Which currencies are supported?",
    "Is my financial data uploaded or stored?",
    "What if a column is detected incorrectly?",
    "How do I import the downloaded QBO file into QuickBooks?",
  ];
  for (const question of faqQuestions) {
    assert.ok(html.includes(question), `Missing rendered FAQ: ${question}`);
  }

  const wordCount = visibleMainWordCount(html);
  assert.ok(
    wordCount >= 1200,
    `Expected at least 1200 visible main-content words, received ${wordCount}`,
  );
```

- [ ] **Step 2: Run the production rendered test and verify that it fails**

Run:

```bash
pnpm test
```

Expected: FAIL on `Convert CSV to QBO without uploading financial data` because the new components are not composed into `app/page.tsx` yet.

- [ ] **Step 3: Compose the new sections in the approved order**

At the top of `app/page.tsx`, use these imports:

```tsx
import { AlternativesComparison } from "./components/AlternativesComparison";
import { ConversionGuide } from "./components/ConversionGuide";
import { Converter } from "./components/Converter";
import { Faq } from "./components/Faq";
```

Insert the guide immediately after the closing `</section>` of `.format-rail` and before `.benefits`:

```tsx
        <ConversionGuide />
```

Insert the comparison immediately after the closing `</section>` of `#how-it-works` and before `<Faq />`:

```tsx
        <AlternativesComparison />
```

- [ ] **Step 4: Add desktop styles for the guide and comparison**

Add these rules immediately before the existing `.benefits` rule in `app/globals.css`:

```css
.conversion-guide {
  display: grid;
  grid-template-columns: 0.78fr 1.22fr;
  gap: clamp(60px, 9vw, 150px);
  width: min(calc(100% - 64px), var(--max-width));
  margin: 0 auto;
  padding: 136px 0 0;
}

.conversion-guide h2,
.alternatives h2 {
  margin: 0;
  color: var(--ink-deep);
  font-family: var(--font-newsreader), serif;
  font-size: clamp(44px, 4vw, 68px);
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 0.98;
}

.conversion-guide__intro > p:last-child {
  max-width: 500px;
  margin: 26px 0 0;
  color: var(--ink-soft);
  line-height: 1.75;
}

.conversion-guide__copy article {
  display: grid;
  grid-template-columns: 42px 1fr;
  gap: 20px;
  padding: 28px 0 32px;
  border-top: 1px solid var(--line);
}

.conversion-guide__copy article:last-child {
  border-bottom: 1px solid var(--line);
}

.conversion-guide__copy article > span {
  padding-top: 4px;
  color: var(--coral-dark);
  font-size: 10px;
  font-weight: 740;
  letter-spacing: 0.08em;
}

.conversion-guide__copy h3 {
  margin: 0 0 10px;
  font-family: var(--font-newsreader), serif;
  font-size: 27px;
  font-weight: 550;
  letter-spacing: -0.03em;
}

.conversion-guide__copy p {
  max-width: 720px;
  margin: 0;
  color: var(--ink-soft);
  font-size: 15px;
  line-height: 1.8;
}
```

Add these rules immediately before the existing `.faq` rule:

```css
.alternatives {
  width: min(calc(100% - 64px), var(--max-width));
  margin: 0 auto;
  padding: 150px 0 0;
}

.alternatives__intro {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: clamp(50px, 8vw, 120px);
  align-items: end;
}

.alternatives__intro > p {
  max-width: 560px;
  margin: 0;
  color: var(--ink-soft);
  line-height: 1.75;
}

.comparison-table-wrap {
  margin-top: 58px;
  overflow-x: auto;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: rgb(255 253 247 / 55%);
  outline-offset: 5px;
}

.comparison-table {
  width: 100%;
  min-width: 1040px;
  border-collapse: collapse;
  table-layout: fixed;
}

.comparison-table th,
.comparison-table td {
  padding: 20px 18px;
  border-right: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  text-align: left;
  vertical-align: top;
}

.comparison-table tr:last-child > * {
  border-bottom: 0;
}

.comparison-table tr > *:last-child {
  border-right: 0;
}

.comparison-table thead th {
  background: var(--paper-bright);
  color: var(--ink-deep);
  font-family: var(--font-newsreader), serif;
  font-size: 19px;
  font-weight: 560;
  line-height: 1.2;
}

.comparison-table tbody th {
  width: 180px;
  color: var(--ink-deep);
  font-size: 11px;
  font-weight: 760;
  letter-spacing: 0.04em;
  line-height: 1.45;
  text-transform: uppercase;
}

.comparison-table tbody td {
  color: var(--ink-soft);
  font-size: 13px;
  line-height: 1.65;
}

.comparison-table thead th:nth-child(2),
.comparison-table tbody td:nth-child(2) {
  background: var(--mint);
  color: var(--ink-deep);
}

.alternatives__note {
  max-width: 900px;
  margin: 24px 0 0;
  color: var(--ink-soft);
  font-size: 12px;
  line-height: 1.7;
}
```

- [ ] **Step 5: Extend the existing tablet and mobile rules**

In the `@media (max-width: 900px)` width list that currently starts with `.format-rail`, add `.conversion-guide` and `.alternatives` so the complete selector list is:

```css
  .format-rail,
  .conversion-guide,
  .benefits,
  .how-it-works,
  .alternatives,
  .faq,
  .closing-cta,
  .site-footer {
    width: min(calc(100% - 40px), var(--max-width));
  }
```

Still inside `@media (max-width: 900px)`, add:

```css
  .conversion-guide,
  .alternatives__intro {
    grid-template-columns: 1fr;
    gap: 48px;
  }
```

In the `@media (max-width: 640px)` width list, add `.conversion-guide` and `.alternatives`:

```css
  .conversion-guide,
  .benefits,
  .how-it-works,
  .alternatives,
  .faq,
  .closing-cta,
  .site-footer {
    width: min(calc(100% - 28px), var(--max-width));
  }
```

Extend the mobile heading selector with the two new headings:

```css
  .conversion-guide h2,
  .section-intro h2,
  .how-it-works h2,
  .alternatives h2,
  .faq h2,
  .closing-cta h2 {
    font-size: 43px;
  }
```

Still inside `@media (max-width: 640px)`, add:

```css
  .conversion-guide {
    gap: 42px;
    padding-top: 100px;
  }

  .conversion-guide__copy article {
    grid-template-columns: 30px 1fr;
    gap: 12px;
  }

  .conversion-guide__copy h3 {
    font-size: 24px;
  }

  .alternatives {
    padding-top: 105px;
  }

  .alternatives__intro {
    gap: 30px;
  }

  .comparison-table-wrap {
    margin-top: 38px;
    border-radius: 14px;
  }

  .comparison-table th,
  .comparison-table td {
    padding: 17px 14px;
  }
```

- [ ] **Step 6: Run focused, full, and production checks**

Run:

```bash
pnpm test:unit
pnpm lint
pnpm test
pnpm test:vercel-build
```

Expected:

- All Vitest component and converter tests pass.
- ESLint exits with status 0.
- The vinext production build succeeds and the rendered HTML test reports one passing test.
- The Next/Vercel production build succeeds and its output test passes.
- The rendered word-count assertion reports no failure, proving the main content contains at least 1,200 English words.

- [ ] **Step 7: Perform desktop and mobile visual verification**

Run the development server:

```bash
pnpm dev
```

Inspect `/` at approximately 1440 px and 390 px viewport widths. Verify:

- The converter remains in the first viewport and behaves exactly as before.
- The guide is two columns on desktop and one column on mobile.
- The comparison's csvtoqbo column is visibly and textually identifiable.
- Only `.comparison-table-wrap` scrolls horizontally at 390 px; the document does not.
- Table focus is visible when reached by keyboard.
- All 12 FAQ summaries remain readable and open normally.

Expected: no overlap, clipped heading, unreadably compressed table column, or document-level horizontal overflow.

- [ ] **Step 8: Commit the composed and verified page**

```bash
git add app/page.tsx app/globals.css tests/rendered-html.test.mjs
git commit -m "feat: expand landing page SEO content"
```

---

## Final Review

- [ ] Run `git diff origin/main...HEAD --check` and expect no whitespace errors.
- [ ] Run `git status -sb` and confirm the implementation worktree is clean.
- [ ] Review `git diff origin/main...HEAD --stat` and confirm the diff is limited to the approved specification, plan, two new content components, FAQ, page composition, styles, and tests.
- [ ] Confirm the visible copy never claims universal bank or QuickBooks compatibility and names no competitor.
- [ ] Confirm no converter, parser, validation, generator, metadata, dependency, or navigation file changed.
