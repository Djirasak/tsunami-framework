# Changelog

All notable changes to Tsunami are listed here, in the style of [Keep a Changelog](https://keepachangelog.com).

Versions follow [semantic versioning](https://semver.org).

## [Unreleased]

## [1.6.1] - 2026-12-12

### Fixed

- Docs: the site loads again on Cloudflare Workers (every page answered "Error 1101, Worker threw exception"). The pages, their HTML and the versions they quote are packed into the app when it is built, because a Worker cannot read `site/content/` from disk, and the OpenNext adapter is 1.20.20, the first that works with Next.js 16.5.1.

## [1.6.0] - 2026-12-12

### Added

- Select, remote options: a result can include an `extra` object. It is saved on the option as `data-extra` and sent in the `tsunami:select:change` event (`selected[].extra`, `null` when there is none), so no second request is needed. The type of a selected option gains `extra`.
- Select, remote options: cursor pagination. When the reply has `pagination.next` (a cursor), the next page is asked with `?cursor=` in place of `?page=`, and `pagination.more` still says whether there is one. Page-number paging works as before.
- Tabs to another page: a `<nav class="tabs">` of links with `<a aria-current="page">` on the current one is styled without any script (`data-variant="line"` and `data-size="sm"` go on the `nav`), so Back no longer shows the wrong tab. `role="tab"` stays for panels in the same page.
- Date picker: `data-time="24"` (or `"12"` for AM and PM) picks a time as well as the date. The value is `YYYY-MM-DD HH:MM` on a 24-hour clock, in the hidden input, `value` and the `change` event, whichever clock is shown. A typed value takes either clock; a day click keeps the panel open and moves focus to the hour; the page hears `change` when a slider is let go. One date only: `data-time` with `data-mode="range"` is an error.
- JSON viewer: a string that is an http, https or file URL is a link.

### Changed

- Date picker: the week starts on Sunday. Pass `firstWeekday: 1` to `mount()` for Monday.
- JSON viewer: an object's keys are shown in alphabetical order. The text in the textarea keeps its own order.
- Save bar: a bar written without `hidden` hides once the form is saved (a submit or `markClean()`), then shows and hides like any other. Before, it stayed up after Save.
- Save bar: a submit that loads the next page (a plain POST) keeps the bar up until that page arrives; before, it hid the moment Save was pressed. A submit the page handles itself (`preventDefault()`, htmx) still hides it at once.

### Fixed

- Date picker: a range shown on two months no longer draws a day twice. Each month shows only its own days (before, the days of the month next to it repeated the other grid's, so a range looked as if it started twice). One month still shows its neighbours' days.
- Code editor: Monaco's loader is found by a hashed file name too (`vs/loader.<hash>.js`, from Django's manifest storage). Before, the editor threw "A code editor needs Monaco" on such a page.
- Select (multiple): a long chip is cut short with an ellipsis and keeps its remove button.

## [1.5.0] - 2026-11-16

### Added

- Words follow the page language. The Table's range text ("1–20 of 58"), the labels of its pagination arrows and its built-in "No results" row use the language of the nearest `lang` attribute, else `<html lang>`, else English; `th-TH` uses Thai. English and Thai are built in, and `tsunami.messages.set(lang, words)` adds or changes words for any language. In the markup, `data-label-prev` and `data-label-next` on the nav and `data-format` / `data-format-empty` on `[data-table-info]` (`{from}`, `{to}`, `{total}`) set them. With `lang="en"` or no `lang`, the text is the same as before.
- Date picker: language and calendar follow the page. Month and weekday names, the written date of `data-format="long|medium"` (a range too) and the panel's label use the nearest `lang`, else `<html lang>`, else English; `data-locale` on `.date-picker` (such as `th-TH-u-ca-buddhist`) or `locale` in `mount()` sets another one. Thai uses the Buddhist era, as `Intl` does, so `lang="th"` shows "15 พ.ย. 2569", and the calendar's header and year list show 2569. The value stays Gregorian `YYYY-MM-DD` everywhere: the hidden input, `value`, the `change` event, `data-min`/`data-max`, presets and a typed field. `data-label` sets the panel's label, and the library's own aria-labels come in English and Thai (`datePicker.*` keys in `tsunami.messages`). A page in another English region, such as `lang="en-GB"`, now writes its dates that way ("15 Nov 2026"); `lang="en"` or no `lang` is the same as before.
- Select: with `data-placeholder`, the first `value=""` option, such as Django's `<option value="">---------</option>`, is the placeholder and needs no `hidden`. A required or multiple select leaves it out of the list. Any other select lists it first as a muted row with the placeholder text, so the field can still be cleared. The native select keeps the option, so a form reset returns to it and the form submits `""`. Without `data-placeholder` the empty option is listed as before.
- Toast from the server: a `<template data-toast>` in the page, such as one rendered from Django messages, Rails flash or Laravel session flash, shows its text as a toast on load, then is removed so it shows once. A template added to the page later shows too. It takes `data-toast-variant`, `data-toast-title` (the text becomes the second line), `data-toast-duration` and `data-toast-id`. The text is read as plain text, and several templates show in page order. Without JS the template renders nothing. A `[data-toast]` button behaves as before.

### Fixed

- Dropdown: a `<form>` in the menu, such as a logout form that POSTs with a CSRF token, takes no space, and its `<button>`, `<a>` and `<label>` look and behave like the other items: layout, hover and focus, disabled, `data-variant="danger"` and the arrow keys. Before, a button inside a form showed as a plain browser button. Submitting a form from a dropdown's button closes the menu with `dropdown.js`, because the browser ignores `popovertarget` on a submit button that has a form. The docs show the nested form and a button with `form="id"` pointing at a form outside the menu.
- Charts draw in the colour the browser resolves, so a token or a series `color` may use `light-dark()`, `color-mix()` or `oklch()` as well as a hex value or `var()`. Before, such a colour reached the canvas as text, and the chart drew in black with no error. A `light-dark()` colour changes with the theme. A colour that cannot be resolved now logs a warning that names it, and the chart uses the accent.

## [1.4.0] - 2026-11-01

### Added

- Indicator: a count (`data-count`), a status dot (`data-status`) or a spinner (`.loader`) on the corner of any element, such as a button, an icon or a card, inside `.indicator`. `data-size="sm"` or `"lg"` on the indicator sizes the marks, `data-pulse` on a dot adds a soft ring for "live", `data-position` moves one to another corner and `data-variant` colours a count. The Avatar keeps its own marks.
- Subnav: put several `.subnav` menus in a row before the content and hide all but one. A sidebar link with `aria-controls="the-subnav-id"` shows that menu, hides the others and opens its current section, and a link in a subnav with `aria-controls` does the same for blocks of content. `aria-current` moves with the click, and such a link does not follow its `href`.
- The selected pill in Tabs and the Segmented control slides to the next option, and so does the underline of the line tabs. A small script (`js/thumb.js`) measures the selected item; without it the selected item still shows, and switches at once. The slide is cut under `prefers-reduced-motion`.

### Changed

- Docs: Installation is its own page, after the overview, with Starters and Frameworks integration next in the sidebar. Frameworks integration links to it instead of repeating the package manager tabs, and the overview no longer has an Example section.
- Docs: each page on Starters has a Preview tab, which shows the page in a frame, next to the Code tab.
- Docs: the rows-per-page select in the Table examples is the Tsunami select, like the other pages, not the browser's own.
- Docs: a link in a live example no longer sends the reader to the docs home page; in the Sidebar example it moves the current item.
- Docs: a few swimmers float on the waves of the landing page and say silly things. A click on the hero makes them panic.

## [1.3.0] - 2026-10-31

### Added

- A Scroll area that has no `tabindex` gets `tabindex="0"`, and so does a code block that scrolls by itself (`.code-block > pre` and the `pre` in Typography): the keyboard can focus it and scroll it (a table that scrolls sideways on a phone was out of reach). Set your own `tabindex` to leave it alone.
- Tabs can hold an inline `svg` in front of the label, such as a logo: it is sized to match the text.

### Changed

- Docs: installing from npm is on the overview, the landing page and the README, with tabs for npm, pnpm, yarn and bun that the docs remember between pages.
- Docs: a new Frameworks integration page for React, Vue, Svelte, SvelteKit and Django, and a package manager example on the Tabs page that says when to use tabs and when a segmented control.

### Fixed

- Adding any element with a Tag input or an OTP input no longer starts every other one on the page again, which cleared the tags the user had typed and added a duplicate screen-reader status line.
- A form with `data-validate` that fails the check no longer reaches your own `submit` handler (React `onSubmit`, Vue `@submit`, Svelte `onsubmit`): the check now runs first.
- `import "@djirasak/tsunami-ui/css"` no longer fails to type-check in TypeScript 6 and 7.
- In a form with `data-validate`, the first error no longer pushes a Submit button away between mouse down and mouse up, which lost the click: each field keeps a line for its error. A field the server already marked `aria-invalid` clears its message as the user types.
- The vendored scripts (Chart.js, TinyMCE, Monaco) no longer end with a `sourceMappingURL` comment for a map that is not shipped. A missing map was a 404 in the browser tools, and it made Django's `collectstatic` fail with `ManifestStaticFilesStorage`.

## [1.2.0] - 2026-10-31

### Added

- An npm package, `@djirasak/tsunami-ui`, with the script, the stylesheet, the TypeScript declarations, the fonts and the flags: `import "@djirasak/tsunami-ui/css"` and `import "@djirasak/tsunami-ui"`.

### Fixed

- A code block that scrolls sideways can be focused and scrolled with the keyboard.

## [1.1.2] - 2026-10-31

### Changed

- The backdrop behind a Dialog, Drawer, Command palette and the Sidebar drawer blurs the page as well as dimming it.
- Docs: the code blocks on the landing page are coloured like the docs pages, and each code block is as tall as the result beside it.

### Fixed

- A Dialog or Drawer no longer lines its header, body and footer up in a row while it fades out.

## [1.1.1] - 2026-10-31

### Changed

- Docs: the landing page shows an online store sales dashboard, and has sections for size, installing from the CDN with a copy button, how Tsunami compares with Pico, Bootstrap and Tailwind, accessibility, browser support and the licence.
- Docs: the overview example shows one class and one attribute, and the component count is worked out from the navigation.

## [1.1.0] - 2026-10-31

### Added

- Form validation: put `data-validate` on a form and errors show under each field.
- TypeScript declarations for `window.tsunami` and its events, built as `dist/tsunami.d.ts`.
- A shared `data-sr-only` style for text that only screen readers should read.
- The Tag input announces its count and its limit.
- The Command palette announces its result count, and its field and list have names.
- Autocomplete announces matches and marks the active option as selected.
- The Tree follows the ARIA tree pattern and works with the arrow keys. Its "no match" line is a live region.
- The Dropdown has `aria-expanded` and responds to the arrow keys, Home and End.
- The Date picker responds to Home, End, PageUp and PageDown, and ArrowDown reopens it.
- The Phone input country button has `aria-expanded`.
- Docs: Starters (three pages to copy), Theming, Events, Validation and Responsive pages, browser support on the overview, and the libraries and licences each page loads.
- The code is now licensed under MIT.

### Changed

- The light-mode accent colour is darker (`#2b7f93` to `#276f81`) so it passes WCAG AA contrast.
- Links inside paragraphs, list items and table cells are underlined.
- TinyMCE is vendored at 6.8.6, the last MIT release, instead of 8.x.
- The editor no longer takes `license_key`.
- The Command group heading is a plain `<span data-heading>` named by `aria-labelledby` instead of `role="heading"`.
- A disabled Accordion item carries `aria-disabled` on its `<summary>`.
- The Timeline note heading can be any heading from h3 to h6.
- The Sidebar drawer takes focus when it opens, and its toggles carry `aria-expanded`.
- A closed Toast hands focus back instead of dropping it.
- Disabled pagination links get `role="link"`.
- The textarea under the rich text editor is out of the tab order.
- Account menu labels start with the visible initials.

### Fixed

- Sliders set `--value` on load, including sliders added later.
- The Image field inputs have labels.
- Empty table headers carry screen-reader text.
- A Scroll area keeps an absolutely placed child, such as screen-reader text in a table header, inside it instead of widening the page.
- A code block with a long line scrolls sideways instead of widening the page.

## [1.0.1] - 2026-10-30

### Added

- Container layout: centred content with a maximum width in four sizes.
- Four full-page examples: login with one-time code, Dashboard, Settings (a four-step setup flow) and Orders (data table with search, filters, bulk actions and a delete dialog).

### Changed

- A popover Sidebar and its sibling sit in a row from 48rem, like the plain Sidebar.
- A pie, doughnut or polarArea Chart legend names the slices, not the series.

### Fixed

- In a Stepper, Enter inside a Tag input, Phone input, Time picker or Select no longer goes to the next step.

## [0.2.0] - 2026-10-30

### Added

- Ten components: Bulk action bar, Description list, Segmented control, Status dot, Copy button, Chip, Filter bar, Tag input, Stepper, Phone input and Time picker, plus One-time code (65 components in all with the Container in 1.0.1).
- `.code-block`: a pre with a copy button in the corner.
- Named date presets for the Date picker, such as `data-preset="last-7-days"`.
- The Date picker can sit inside an input group.
- Sidebar `data-keep-scroll` keeps the scroll position between page loads.

### Fixed

- One-time code boxes start on their own when they are added after the page is parsed.
- The code block copy button lines up with the first line and no longer hides a long line that scrolls under it.

## [0.1.4] - 2026-10-30

### Changed

- The landing page shows the version in the footer.

## [0.1.3] - 2026-10-30

### Fixed

- Stat cells stack one per row on a narrow screen so their lines line up.

## [0.1.2] - 2026-10-30

### Added

- A landing page with an animated sea and a dashboard made of Tsunami components.

### Changed

- Tsunami is now described as a quiet UI framework, not a CSS framework. The core (`tsunami.min.css` and `tsunami.min.js`) has no runtime dependencies. Five components load a library of their own, only on the pages that use them.
- The code editor (Monaco) loads from jsDelivr like the other library scripts.

## [0.1.1] - 2026-10-30

### Added

- Load Tsunami from jsDelivr: `dist/` is committed so each tag carries the built files.
- Page metadata for the docs: Open Graph image, sitemap and robots file.

### Changed

- The docs moved to a Next.js app on Cloudflare Workers.
- The docs pages `btn` and `empty` are now `button` and `empty-state`.

## [0.1.0] - 2026-10-30

First release. Semantic HTML and `data-*` attributes, with no runtime dependencies in the core.

### Added

- About 50 components (53 docs pages), styled with CSS variables, light and dark themes, and zero-specificity selectors.
- Lucide icons and 270 country flags.
- Toast, Autocomplete, Dropzone, Code editor (Monaco), Chart (Chart.js), Date picker, Color field, Sortable and Command palette.
- Data table with pages, search, column filters, column visibility and a sticky header.
- `.h1` to `.h6` classes that give any element the look of a heading.
- A Claude skill (`.claude/skills/tsunami`) that describes the classes and `data-*` attributes.

[Unreleased]: https://github.com/Djirasak/tsunami-framework/compare/v1.6.1...HEAD
[1.6.1]: https://github.com/Djirasak/tsunami-framework/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/Djirasak/tsunami-framework/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/Djirasak/tsunami-framework/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/Djirasak/tsunami-framework/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/Djirasak/tsunami-framework/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/Djirasak/tsunami-framework/compare/v1.1.2...v1.2.0
[1.1.2]: https://github.com/Djirasak/tsunami-framework/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/Djirasak/tsunami-framework/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/Djirasak/tsunami-framework/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/Djirasak/tsunami-framework/compare/v0.2.0...v1.0.1
[0.2.0]: https://github.com/Djirasak/tsunami-framework/compare/v0.1.4...v0.2.0
[0.1.4]: https://github.com/Djirasak/tsunami-framework/compare/v0.1.3...v0.1.4
[0.1.3]: https://github.com/Djirasak/tsunami-framework/compare/v0.1.2...v0.1.3
[0.1.2]: https://github.com/Djirasak/tsunami-framework/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/Djirasak/tsunami-framework/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/Djirasak/tsunami-framework/releases/tag/v0.1.0
