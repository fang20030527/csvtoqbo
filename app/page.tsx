import { AlternativesComparison } from "./components/AlternativesComparison";
import { ConversionGuide } from "./components/ConversionGuide";
import { Converter } from "./components/Converter";
import { Faq } from "./components/Faq";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to converter
      </a>

      <header className="site-header">
        <a className="wordmark" href="#" aria-label="csvtoqbo home">
          <span className="wordmark__csv">csv</span>
          <span className="wordmark__arrow" aria-hidden="true">
            →
          </span>
          <span>qbo</span>
        </a>

        <nav className="site-nav" aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#faq">FAQ</a>
        </nav>

        <div className="header-trust">
          <span className="header-trust__dot" aria-hidden="true" />
          Private · No sign-up
        </div>
      </header>

      <main id="main-content">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="hero-kicker">
              <span>Private conversion</span>
              <span aria-hidden="true">/</span>
              <span>Made for QuickBooks</span>
            </p>
            <h1 id="hero-title">
              Convert <span className="hero-title__accent">CSV to QBO</span> —
              Free, Private, In-Browser
            </h1>
            <p className="hero-lede">
              Upload a bank or credit-card CSV, check the columns, and download
              a clean QBO file. No account, no waiting, no data upload.
            </p>

            <div className="hero-trust-list" aria-label="Product benefits">
              <span>
                <i aria-hidden="true">01</i>
                Runs in your browser
              </span>
              <span>
                <i aria-hidden="true">02</i>
                Nothing stored
              </span>
              <span>
                <i aria-hidden="true">03</i>
                USD · CAD · GBP · EUR
              </span>
            </div>

            <div className="privacy-stamp" aria-hidden="true">
              <span>your file</span>
              <strong>stays here</strong>
              <span>on this device</span>
            </div>
          </div>

          <div className="hero-converter">
            <div className="hero-converter__backdrop" aria-hidden="true" />
            <Converter />
          </div>
        </section>

        <section className="format-rail" aria-label="Conversion path">
          <div>
            <span className="format-rail__label">Start with</span>
            <strong>Bank CSV</strong>
          </div>
          <div className="format-rail__line" aria-hidden="true">
            <span />
            <i>private in-browser conversion</i>
            <span />
          </div>
          <div>
            <span className="format-rail__label">Finish with</span>
            <strong>QBO file</strong>
          </div>
        </section>

        <ConversionGuide />

        <section className="benefits" aria-labelledby="benefits-title">
          <div className="section-intro">
            <p className="eyebrow">Built for the real handoff</p>
            <h2 id="benefits-title">
              Clean transactions, without the accounting-tool drama.
            </h2>
          </div>

          <div className="benefit-grid">
            <article className="benefit-card benefit-card--private">
              <span className="benefit-card__number">01</span>
              <div className="benefit-card__mark" aria-hidden="true">
                <span />
              </div>
              <h3>Private by design</h3>
              <p>
                Your CSV is read and converted on this device. Transaction data
                is never uploaded to us.
              </p>
              <span className="benefit-card__foot">
                Browser-local processing
              </span>
            </article>

            <article className="benefit-card benefit-card--smart">
              <span className="benefit-card__number">02</span>
              <div className="column-sample" aria-hidden="true">
                <span>Date</span>
                <span>Description</span>
                <span>Amount</span>
                <i />
                <i />
                <i />
              </div>
              <h3>Smart column matching</h3>
              <p>
                Common date, description, amount, debit, and credit columns are
                matched automatically—and stay editable.
              </p>
              <span className="benefit-card__foot">You keep final control</span>
            </article>

            <article className="benefit-card benefit-card--ready">
              <span className="benefit-card__number">03</span>
              <div className="account-switch" aria-hidden="true">
                <span>Bank</span>
                <span>Card</span>
              </div>
              <h3>Bank and card ready</h3>
              <p>
                Create QBO statement files for checking, savings, and
                credit-card transactions in four major currencies.
              </p>
              <span className="benefit-card__foot">
                One dependable workflow
              </span>
            </article>
          </div>
        </section>

        <section
          className="how-it-works"
          id="how-it-works"
          aria-labelledby="how-title"
        >
          <div className="how-it-works__title">
            <p className="eyebrow">A three-minute job</p>
            <h2 id="how-title">From spreadsheet to import-ready.</h2>
            <p>
              No template hunting. No account setup. The converter only asks for
              what the QBO file actually needs.
            </p>
          </div>

          <ol className="steps-list">
            <li>
              <span className="steps-list__number">01</span>
              <div>
                <h3>Drop in your CSV</h3>
                <p>
                  Use a transaction export from your bank or credit-card
                  provider.
                </p>
              </div>
            </li>
            <li>
              <span className="steps-list__number">02</span>
              <div>
                <h3>Check the match</h3>
                <p>
                  Confirm the date, description, and amount columns in a live
                  preview.
                </p>
              </div>
            </li>
            <li>
              <span className="steps-list__number">03</span>
              <div>
                <h3>Download your QBO</h3>
                <p>
                  Choose the account type and currency, then import the file
                  into QuickBooks.
                </p>
              </div>
            </li>
          </ol>
        </section>

        <AlternativesComparison />

        <Faq />

        <section className="closing-cta" aria-labelledby="closing-title">
          <div>
            <p className="eyebrow">The short version</p>
            <h2 id="closing-title">CSV in. QBO out. Nothing stored.</h2>
          </div>
          <a className="button button--primary" href="#main-content">
            Convert a CSV
            <span aria-hidden="true">↑</span>
          </a>
        </section>
      </main>

      <footer className="site-footer">
        <a className="wordmark wordmark--footer" href="#">
          csv<span aria-hidden="true">→</span>qbo
        </a>
        <p>
          QuickBooks is a trademark of Intuit Inc. csvtoqbo is not affiliated
          with or endorsed by Intuit.
        </p>
        <span>Files stay on your device.</span>
      </footer>
    </>
  );
}
