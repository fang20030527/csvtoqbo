import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

function visibleMainWordCount(html) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? "";
  const text = main
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(?:amp|nbsp|quot|#39);/g, " ");

  return text.match(/\b[A-Za-z]+(?:[’'][A-Za-z]+)*\b/g)?.length ?? 0;
}

test("server-renders the finished csvtoqbo product page", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(
    html,
    /<title>Convert CSV to QBO Free — No Upload, Browser-Based Converter<\/title>/i,
  );
  assert.match(
    html,
    /Convert <span class="hero-title__accent">CSV to QBO<\/span> —\s*Free, Private, In-Browser/,
  );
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
  assert.match(html, /Drop your CSV here/);
  assert.match(html, /Private by design/);
  assert.match(html, /CSV in\. QBO out\. Nothing stored\./);
  assert.match(html, /QuickBooks is a trademark of Intuit Inc\./);
  assert.doesNotMatch(
    html,
    /codex-preview|Starter Project|Your site is taking shape/,
  );
});
