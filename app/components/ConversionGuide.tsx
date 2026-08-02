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
