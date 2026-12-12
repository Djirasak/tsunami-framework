import { afterEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// The summary of a CI run, from the reports the jobs leave. The e2e and a11y jobs
// run in parts (shards), one report each; the summary adds them up.
const dirs: string[] = [];
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

const spec = (title: string, status = "expected") => ({
  title,
  tests: [{ status, results: [{ duration: 100, error: status === "unexpected" ? { message: "boom" } : undefined }] }],
});
const e2e = (specs: ReturnType<typeof spec>[], ms: number, flaky = 0) => ({
  stats: {
    duration: ms,
    expected: specs.filter((s) => s.tests[0].status === "expected").length,
    unexpected: specs.filter((s) => s.tests[0].status === "unexpected").length,
    flaky,
    skipped: 0,
  },
  suites: [{ title: "a.spec.ts", file: "a.spec.ts", specs }],
});
const a11y = (pages: number, rules: { id: string; count: number; pages: string[] }[], ms: number) => ({
  pages,
  views: 3,
  total: rules.reduce((n, r) => n + r.count, 0),
  ms,
  rules: rules.map((r) => ({ impact: "serious", help: `help ${r.id}`, ...r })),
});

function summarize(files: Record<string, unknown>, env: Record<string, string> = {}) {
  const dir = mkdtempSync(join(tmpdir(), "ci-summary-"));
  dirs.push(dir);
  for (const [name, body] of Object.entries(files)) writeFileSync(join(dir, name), JSON.stringify(body));
  const run = Bun.spawnSync(["bun", join(import.meta.dir, "ci-summary.ts"), dir], {
    env: { PATH: process.env.PATH ?? "", CHECK: "success", E2E: "success", A11Y: "success", ...env },
  });
  expect(run.exitCode).toBe(0);
  return run.stdout.toString();
}

describe("e2e parts", () => {
  test("add up, and the time is the longest part", () => {
    const out = summarize(
      {
        "e2e-chromium-1.json": e2e([spec("one"), spec("two")], 30_000),
        "e2e-chromium-2.json": e2e([spec("three")], 45_000),
      },
      { E2E_SHARDS: "2" },
    );
    expect(out).toMatch(/\| Chromium \| 3 passed \| 45s \|/);
  });

  test("a part that never reported fails the browser", () => {
    const out = summarize({ "e2e-chromium-1.json": e2e([spec("one")], 1000) }, { E2E_SHARDS: "2" });
    expect(out).toMatch(/❌ \| Chromium \| 1 passed · \*\*1 of 2 parts never reported\*\*/);
  });

  test("a failed test in any part is listed once, with its browser", () => {
    const out = summarize(
      {
        "e2e-firefox-1.json": e2e([spec("fine")], 1000),
        "e2e-firefox-2.json": e2e([spec("broken", "unexpected")], 1000),
      },
      { E2E_SHARDS: "2" },
    );
    expect(out).toMatch(/\| Firefox \| 1 passed · \*\*1 failed\*\* \|/);
    expect(out.match(/broken/g)?.length).toBe(1);
  });

  test("one report without a part number still reads", () => {
    const out = summarize({ "e2e-webkit.json": e2e([spec("one")], 2000) });
    expect(out).toMatch(/\| WebKit \| 1 passed \| 2s \|/);
  });
});

describe("a11y parts", () => {
  test("pages and problems add up; a rule found in two parts is one row", () => {
    const out = summarize(
      {
        "a11y-1.json": a11y(20, [{ id: "color-contrast", count: 2, pages: ["/docs/a"] }], 40_000),
        "a11y-2.json": a11y(21, [{ id: "color-contrast", count: 1, pages: ["/docs/b"] }], 50_000),
      },
      { A11Y_SHARDS: "2" },
    );
    expect(out).toMatch(/\| Accessibility \| 41 pages × 3 views · \*\*3 problems\*\* \| 50s \|/);
    expect(out.match(/`color-contrast`/g)?.length).toBe(1);
    expect(out).toContain("`/docs/a`, `/docs/b`");
  });

  test("a part that never reported fails the row", () => {
    const out = summarize({ "a11y-1.json": a11y(20, [], 1000) }, { A11Y_SHARDS: "4" });
    expect(out).toMatch(/❌ \| Accessibility \| 20 pages × 3 views · no serious problems · \*\*3 of 4 parts never reported\*\*/);
  });
});
