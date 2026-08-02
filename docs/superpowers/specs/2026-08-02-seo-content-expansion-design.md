# SEO Content Expansion Design

Date: 2026-08-02

## Summary

Expand the English-language csvtoqbo landing page from roughly 509 visible
words to approximately 1,250–1,400 words. The expansion must strengthen the
page's relevance for `convert CSV to QBO` and closely related searches without
turning the converter into a keyword-heavy article or delaying the primary
upload action.

The change adds three kinds of useful, visible content:

1. A 250–300 word explanation immediately below the hero and conversion-path
   rail.
2. A category-based comparison section explaining when csvtoqbo is preferable
   to common alternative workflows.
3. An expanded FAQ containing 12 practical, long-tail questions.

The converter behavior, QBO generation, upload flow, metadata, and existing
calls to action remain unchanged.

## Goals

- Reach at least 1,200 words of useful, user-visible English copy on the page.
- Use `convert CSV to QBO` and natural variants in headings and prose without
  repetitive or unnatural phrasing.
- Answer the most common pre-conversion questions for QuickBooks users,
  bookkeepers, accountants, and small-business operators.
- Explain csvtoqbo's privacy, cost, setup, mapping, preview, and supported
  account advantages accurately.
- Preserve the converter as the dominant first-screen action.
- Match the existing editorial visual language and responsive behavior.

## Non-goals

- Changing the converter, parser, validation, or QBO generator.
- Claiming compatibility with every bank, CSV export, or QuickBooks version.
- Naming or criticizing specific competitors.
- Adding comparison claims that cannot be verified from the product.
- Adding FAQ JSON-LD or other structured data in this change.
- Adding images, third-party packages, analytics, or new navigation items.

## Content Principles

All new copy is in English and uses plain, practical language. It should help a
visitor decide whether the converter fits their file and understand what will
happen before they upload anything.

Keyword usage follows these rules:

- Use the exact phrase `convert CSV to QBO` in one section heading or opening
  sentence and naturally in supporting copy.
- Use close variants such as `CSV to QuickBooks`, `bank CSV to QBO file`,
  `CSV-to-QBO converter`, and `convert a CSV file for QuickBooks` only where
  they fit the meaning.
- Do not repeat the exact phrase in adjacent sentences or add keyword lists.
- Prefer concrete product explanations over promotional filler.

All product claims must remain grounded in current behavior:

- Processing happens locally in the browser.
- No account or installation is required.
- Users can inspect and correct column mappings.
- The converter accepts a signed amount column or separate debit and credit
  columns.
- Bank and credit-card QBO outputs are supported.
- Supported currencies are USD, CAD, GBP, and EUR.
- Invalid rows are identified before download.

## Page Structure

The final section order is:

1. Header
2. Hero and converter
3. Existing conversion-path rail
4. New explanatory content
5. Existing benefits
6. Existing how-it-works section
7. New alternatives comparison
8. Expanded FAQ
9. Existing closing call to action
10. Footer

The hero remains concise. Long-form content starts below the first conversion
path so that the upload action keeps first-screen priority.

## Explanatory Section

The new section contains 250–300 words split into three short, scannable
paragraph groups rather than one large block.

Its working heading is:

> Convert CSV to QBO without uploading financial data

The three content groups cover:

1. **Why conversion is needed.** Explain that a CSV is a general spreadsheet
   export, while QBO is a QuickBooks Web Connect statement format containing
   structured transaction and account information.
2. **How csvtoqbo works.** Explain browser-local parsing, automatic column
   suggestions, editable mappings, validation, preview, and download.
3. **Who and what it supports.** Explain that the workflow is suited to bank or
   credit-card transaction exports with a date, description, and either a
   signed amount or separate debit and credit values.

The section uses the existing `eyebrow` treatment and a two-column editorial
layout: a compact heading and introduction on the left, with the three content
groups on the right. On narrow screens it becomes a single column.

## Alternatives Comparison

The new section follows the how-it-works section and precedes the FAQ. Its
heading is:

> Why choose csvtoqbo over alternatives?

The comparison is category-based and does not name competitors. It compares:

- csvtoqbo
- Manual CSV preparation
- Upload-based online converters
- Desktop or paid conversion tools

The comparison dimensions are:

- Whether financial data normally leaves the device
- Registration or installation requirements
- Cost and setup effort
- How columns are mapped or corrected
- Bank and credit-card QBO output
- Preview and correction before generation

Claims about alternatives use qualified wording such as `typical workflow`,
`may`, and `varies by tool`. The table must not imply that every product in a
category behaves identically. csvtoqbo's cells may be definitive because they
describe behavior implemented in this repository.

The section includes a short explanatory paragraph below or beside the table
to make clear that the best choice depends on the user's workflow. csvtoqbo is
positioned for a quick, private, single-file conversion; manual or installed
workflows may remain suitable when a user needs custom editing, recurring batch
processing, direct connections, or other features outside csvtoqbo's scope.

## FAQ Expansion

The FAQ retains its current `<details>` interaction and numbered presentation.
It expands from six entries to these 12 questions:

1. What is a QBO file?
2. How do I convert CSV to QBO?
3. Can I convert CSV to QBO for free?
4. Can QuickBooks import a CSV file directly?
5. Which CSV columns are required?
6. Are separate debit and credit columns supported?
7. Which date formats are supported?
8. Does it work for bank and credit-card accounts?
9. Which currencies are supported?
10. Is my financial data uploaded or stored?
11. What if a column is detected incorrectly?
12. How do I import the downloaded QBO file into QuickBooks?

Each answer should be approximately 45–75 words where the topic warrants it.
Answers must be self-contained, factual, and useful when read independently.
The direct-import answer should acknowledge that QuickBooks products and
versions differ instead of promising one universal workflow. The final import
answer should provide general guidance and tell users to follow the import
options shown by their specific QuickBooks product.

## Components and Boundaries

Create two focused presentational components:

- `ConversionGuide` owns the explanatory section's copy and markup.
- `AlternativesComparison` owns the comparison data, table, qualification
  copy, and markup.

Keep the FAQ question data and `<details>` rendering in the existing `Faq`
component. The home page composes the new components in the confirmed order.
No component needs client-side state, event handlers, or a `use client`
directive.

## Visual and Responsive Design

Both new sections reuse the existing warm paper background, deep green ink,
coral accents, Newsreader display type, Instrument Sans body type, border
tokens, maximum page width, and spacing scale.

The explanatory section follows the page's established asymmetrical two-column
layout. Paragraph groups use restrained dividers or numbering to improve
scannability without looking like additional feature cards.

The comparison uses a semantic `<table>` with a visible caption or associated
heading. Desktop presentation keeps row labels fixed in the first column and
gives csvtoqbo a subtle mint highlight. On smaller screens, the table remains
semantically intact inside a horizontally scrollable container. It must not
shrink text until the columns become unreadable.

At tablet and mobile breakpoints, the explanatory section stacks to one column,
section widths match existing content sections, and spacing is reduced in line
with the current benefits, how-it-works, and FAQ rules.

## Accessibility

- Every new section has an accessible heading referenced by
  `aria-labelledby`.
- The comparison uses native table structure with column and row headers.
- Horizontal table scrolling remains keyboard accessible and does not hide
  focus indicators.
- Color is not the only way csvtoqbo is identified as the recommended option;
  its text header remains explicit.
- Existing heading order remains one H1 followed by H2 and H3 headings.
- FAQ continues to use native `<details>` and `<summary>` controls.

## Error Handling and Data Flow

The new sections are server-rendered static content with no runtime data flow
and no new error states. They do not read uploaded files, converter state, URL
parameters, or external services. Existing converter errors and validation are
unchanged.

## Testing and Verification

Update the server-rendered HTML test to verify:

- The explanatory section heading is present.
- The alternatives comparison heading and category labels are present.
- All 12 FAQ questions render in the HTML.
- Core phrases such as `convert CSV to QBO` and `CSV to QuickBooks` appear in
  useful prose.
- The existing title, H1, converter, CTA, and trademark assertions continue to
  pass.

Add a deterministic visible-copy word-count assertion or a small test helper
that strips markup and non-content output before counting words. The test must
verify at least 1,200 words without depending on an exact total, so minor copy
edits do not make it brittle.

Run:

- ESLint
- Unit tests
- Production build and server-rendered HTML test
- A desktop and mobile visual check of the two new sections and the expanded
  FAQ

## Success Criteria

- The rendered page contains at least 1,200 visible English words.
- The exact target phrase and close variants read naturally in context.
- The comparison accurately distinguishes the four workflow categories without
  unsupported universal claims.
- Twelve FAQ questions appear and provide substantive answers.
- The upload converter remains above the expanded content and unchanged in
  behavior.
- No horizontal page overflow appears at desktop or mobile widths; only the
  comparison container may scroll horizontally on small screens.
- Existing tests plus the new content assertions pass.
