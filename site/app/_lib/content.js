// The docs content, packed by scripts/content.ts into content.gen.json before
// dev and build: pages.json (title and library scripts per page), nav.json
// (the sidebar and the search palette) and the HTML of each page (the inner
// HTML of <main>; edit site/content/<name>.html). It is imported rather than
// read from disk because the Worker that serves the docs has no filesystem.
import data from "./content.gen.json";

export const { pages, nav } = data;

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

// The gzip size of dist/tsunami.min.js and .css, so the landing quotes real
// numbers.
export const bundleSizes = () => data.sizes;

// The framework's version, from the root package.json: content writes it as
// {{version}} (the badge and the CDN links).
export const version = () => data.version;

// Content writes the version of a vendored library as {{vendor:chart}}, so a
// page never repeats a version that the next update would leave behind.
export const html = (slug) =>
  data.html[slug]
    .replaceAll("{{version}}", version())
    .replaceAll("{{components}}", String(componentCount()))
    .replace(/\{\{vendor:([a-z-]+)\}\}/g, (_, name) => data.vendors[name] ?? "?");

// The date of the last commit that touched a page's HTML, for the sitemap.
export const lastModified = (slug) => new Date(data.modified[slug]);

// Pages rendered inside the docs shell, without a page of their own in app/.
export const plainSlugs = Object.keys(pages).filter(
  (slug) =>
    slug !== "index" &&
    !pages[slug].bare &&
    !pages[slug].libs.length,
);
