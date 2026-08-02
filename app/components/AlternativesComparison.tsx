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
            {comparisonRows.map(
              ({ label, csvtoqbo, manual, online, desktop }) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{csvtoqbo}</td>
                  <td>{manual}</td>
                  <td>{online}</td>
                  <td>{desktop}</td>
                </tr>
              ),
            )}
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
