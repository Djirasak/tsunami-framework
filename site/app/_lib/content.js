// Reads site/content at build time: pages.json (title and library scripts per
// page), nav.json (the sidebar and the search palette) and <name>.html (the
// inner HTML of <main>, the source to edit).
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";

const dir = join(process.cwd(), "content");
const json = (name) => JSON.parse(readFileSync(join(dir, name), "utf8"));

export const pages = json("pages.json");
export const nav = json("nav.json");

// How many components there are: the pages in the component groups of nav.json,
// not the Foundations pages or the ones marked "guide" (Validation, Responsive).
// Pages and the landing say it as {{components}} so the number cannot drift.
export const componentCount = () =>
  nav
    .filter((group) => group.title && group.title !== "Foundations")
    .flatMap((group) => group.items)
    .filter((item) => !item.guide).length;
export const describe = (text) =>
  text.replaceAll("{{components}}", String(componentCount()));

// The gzip size of dist/tsunami.min.js and .css, read from the copy in public/dist
// (sync.ts puts it there before dev and build), so the landing quotes real numbers.
export function bundleSizes() {
  const kb = (file) => {
    try {
      const raw = readFileSync(join(process.cwd(), "public", "dist", file));
      return `${Math.round(gzipSync(raw, { level: 9 }).length / 1024)} KB`;
    } catch {
      return "?";
    }
  };
  return { js: kb("tsunami.min.js"), css: kb("tsunami.min.css") };
}

// The framework's version, from the root package.json: content writes it as
// {{version}} (the badge and the CDN links). It is read on every call, so a
// bump shows in `bun run docs` without a restart.
export const version = () =>
  JSON.parse(readFileSync(join(process.cwd(), "..", "package.json"), "utf8"))
    .version;

// The version of a vendored library, read from the file that records where it
// came from: the first line of vendor/<name>/SOURCE.txt, or for the flags and
// the icon font the line that names them. Content writes it as
// {{vendor:chart}}, so a page never repeats a version that the next update
// would leave behind.
const SOURCES = {
  flags: ["flags/SOURCE.txt", 0],
  lucide: ["fonts/CHECKSUMS.txt", /lucide\.woff2/],
};
const vendorVersion = (name) => {
  const [file, line] = SOURCES[name] ?? [`vendor/${name}/SOURCE.txt`, 0];
  // The file name is a variable, so Turbopack would trace the whole project
  // for it. It is read only while the pages are built, and every path it can
  // take is one of the vendor records above: nothing needs tracing.
  const lines = readFileSync(
    /*turbopackIgnore: true*/ join(/*turbopackIgnore: true*/ process.cwd(), "..", file),
    "utf8",
  ).split("\n");
  const text = typeof line === "number" ? lines[line] : lines.find((l) => line.test(l));
  return text?.match(/(\d+\.\d+\.\d+)/)?.[1] ?? "?";
};

export const html = (slug) =>
  readFileSync(join(dir, `${slug}.html`), "utf8")
    .replaceAll("{{version}}", version())
    .replaceAll("{{components}}", String(componentCount()))
    .replace(/\{\{vendor:([a-z-]+)\}\}/g, (_, name) => vendorVersion(name));

// The date of the last commit that touched a page's HTML, for the sitemap.
// Falls back to the page's file time when git is not available (for example
// in a build from an exported tarball).
export function lastModified(slug) {
  const file = join(dir, `${slug}.html`);
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cI", "--", file], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (out) return new Date(out);
  } catch {}
  return statSync(file).mtime;
}

// Pages rendered inside the docs shell, without a page of their own in app/.
export const plainSlugs = Object.keys(pages).filter(
  (slug) =>
    slug !== "index" &&
    !pages[slug].bare &&
    !pages[slug].libs.length,
);
