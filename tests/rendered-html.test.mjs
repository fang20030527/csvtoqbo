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
  assert.match(html, /Drop your CSV here/);
  assert.match(html, /Private by design/);
  assert.match(html, /CSV in\. QBO out\. Nothing stored\./);
  assert.match(html, /QuickBooks is a trademark of Intuit Inc\./);
  assert.doesNotMatch(
    html,
    /codex-preview|Starter Project|Your site is taking shape/,
  );
});
