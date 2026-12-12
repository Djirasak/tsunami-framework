// Packs site/content into app/_lib/content.gen.json, which content.js and
// examples.js import. The docs run on Cloudflare Workers, where there is no
// filesystem to read content/ from at request time, so everything a page
// needs is read here and bundled with the Worker: pages.json, nav.json,
// examples.json, the HTML of every page and example, the framework version,
// the versions of the vendored libraries, the gzip size of the bundle and the
// date of the last commit of each page (for the sitemap).
// sync.ts runs this before dev and build; dev.ts runs it again when a file in
// content/ or the root package.json changes.
import { $ } from "bun";
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join, resolve } from "node:path";

const site = resolve(import.meta.dir, "..");
const root = resolve(site, "..");
const dir = join(site, "content");
const read = (file: string) => readFileSync(file, "utf8");
const json = (name: string) => JSON.parse(read(join(dir, name)));

const html = (folder: string) =>
  Object.fromEntries(
    readdirSync(folder)
      .filter((name) => name.endsWith(".html"))
      .map((name) => [name.slice(0, -5), read(join(folder, name))]),
  );
const pages = html(dir);
const examples = html(join(dir, "examples"));

// The version of a vendored library, from the file that records where it
// came from: the first line of vendor/<name>/SOURCE.txt, or for the flags and
// the icon font the line that names them. Content writes it as {{vendor:chart}}.
const SOURCES: Record<string, [string, number | RegExp]> = {
  flags: ["flags/SOURCE.txt", 0],
  lucide: ["fonts/CHECKSUMS.txt", /lucide\.woff2/],
};
const vendorVersion = (name: string) => {
  const [file, line] = SOURCES[name] ?? [`vendor/${name}/SOURCE.txt`, 0];
  const lines = read(join(root, file)).split("\n");
  const text =
    typeof line === "number" ? lines[line] : lines.find((l) => line.test(l));
  return text?.match(/(\d+\.\d+\.\d+)/)?.[1] ?? "?";
};
const vendors = Object.fromEntries(
  [...new Set(
    Object.values(pages).flatMap((text) =>
      [...text.matchAll(/\{\{vendor:([a-z-]+)\}\}/g)].map((m) => m[1]),
    ),
  )].map((name) => [name, vendorVersion(name)]),
);

// The gzip size of the copy of dist/ in public/dist (sync.ts puts it there
// first), so the landing quotes real numbers.
const kb = (file: string) => {
  try {
    const raw = readFileSync(join(site, "public", "dist", file));
    return `${Math.round(gzipSync(raw, { level: 9 }).length / 1024)} KB`;
  } catch {
    return "?";
  }
};

// The date of the last commit that touched each page, from one `git log`
// over content/. A page with no commit yet (or a build without git, such as
// one from an exported tarball) falls back to its file time.
const committed: Record<string, string> = {};
try {
  const log = await $`git log --format=@%cI --name-only -- ${dir}`
    .cwd(root)
    .quiet()
    .text();
  let date = "";
  for (const line of log.split("\n")) {
    if (line.startsWith("@")) date = line.slice(1);
    else if (line.endsWith(".html")) {
      const slug = line.replace(/^site\/content\//, "").slice(0, -5);
      committed[slug] ??= date;
    }
  }
} catch {}
const modified = Object.fromEntries(
  [
    ...Object.keys(pages),
    ...Object.keys(examples).map((slug) => `examples/${slug}`),
  ].map((slug) => [
    slug,
    committed[slug] ??
      statSync(join(dir, `${slug}.html`)).mtime.toISOString(),
  ]),
);

const out = {
  pages: json("pages.json"),
  nav: json("nav.json"),
  examples: json("examples.json"),
  html: pages,
  exampleHtml: examples,
  version: JSON.parse(read(join(root, "package.json"))).version,
  vendors,
  sizes: { js: kb("tsunami.min.js"), css: kb("tsunami.min.css") },
  modified,
};
const file = join(site, "app", "_lib", "content.gen.json");
const text = JSON.stringify(out);
// Writing the same text again would still make next dev reload the pages.
let old = "";
try {
  old = read(file);
} catch {}
if (old !== text) writeFileSync(file, text);
