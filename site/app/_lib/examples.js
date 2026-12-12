// Full-page examples: content/examples.json (title, description and library
// scripts per example) and content/examples/<slug>.html, the whole body of the
// page, with no docs chrome. Each example is in its own route group so it can
// load its library scripts in <head>, as the docs pages do.
import ExampleBar from "../_components/ExampleBar";
import { version } from "./content";
import data from "./content.gen.json";
import { exampleMetadata as metadataOf } from "./seo";

// Both are packed into content.gen.json by scripts/content.ts (see content.js).
export const { examples } = data;

export const exampleHtml = (slug) =>
  data.exampleHtml[slug].replaceAll("{{version}}", version());

// The page file of an example: its metadata and its component.
export function examplePage(slug) {
  return {
    metadata: metadataOf(slug, examples[slug]),
    Page: () => (
      <div
        style={{ display: "contents" }}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: exampleHtml(slug) }}
      />
    ),
  };
}

// The group layout of an example: its library scripts, then the content and
// the small bar that leads back to the docs and to the source.
export function exampleLayout(slug, Root) {
  return function Layout({ children }) {
    return (
      <Root docs={false} libs={examples[slug].libs}>
        {children}
        <ExampleBar slug={slug} />
      </Root>
    );
  };
}
