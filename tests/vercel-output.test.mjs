import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

test("Vercel build produces a complete Next.js output directory", async () => {
  await access(new URL("../.next/BUILD_ID", import.meta.url));
  const buildId = await readFile(
    new URL("../.next/BUILD_ID", import.meta.url),
    "utf8",
  );

  assert.match(buildId.trim(), /^[A-Za-z0-9_-]+$/);
});
