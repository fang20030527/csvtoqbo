const questions = [
  {
    question: "What is a QBO file?",
    answer:
      "A QBO file is a QuickBooks Web Connect statement file. It packages bank or credit-card transactions in the OFX format QuickBooks expects for imports.",
  },
  {
    question: "Do you upload or store my data?",
    answer:
      "No. csvtoqbo reads your CSV and creates the QBO file in your browser. The file contents, transaction values, and account identifier are not sent to a server or saved in browser storage.",
  },
  {
    question: "Which CSV columns are supported?",
    answer:
      "You need a date, a description or payee, and either one signed amount column or separate debit and credit columns. csvtoqbo automatically suggests common English banking headers and lets you change every match.",
  },
  {
    question: "Does it work for credit cards?",
    answer:
      "Yes. Choose Credit card in the account settings and csvtoqbo will generate the credit-card statement structure expected in a QBO file.",
  },
  {
    question: "Which currencies are supported?",
    answer:
      "The first release supports USD, CAD, GBP, and EUR. Choose the currency that matches the source account before downloading.",
  },
  {
    question: "What if a column is not detected correctly?",
    answer:
      "Use the column selectors above the preview to choose the correct date, description, amount, debit, or credit field. The preview and validation results update immediately.",
  },
];

export function Faq() {
  return (
    <section className="faq" id="faq" aria-labelledby="faq-title">
      <div className="faq__intro">
        <p className="eyebrow">Good to know</p>
        <h2 id="faq-title">Questions before you drop a file?</h2>
        <p>
          The converter is deliberately small. Here is exactly what it does—and
          what it never does.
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
