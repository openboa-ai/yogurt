# Yogurt web guide runtime

The owner selected React and Vite for the Yogurt website, React with Next.js or Vite for consuming web projects, and Native SDK for native applications. The guide is a static Vite application deployed on Vercel. The web component package and design tokens remain independent of the consuming web host. Native uses its own adapter and is qualified separately.

## Routes and compatibility

[Guide routes](../../../../apps/guide/guide-routes.mjs) define primary pages, detail paths and legacy addresses. A component has one canonical path under `/components/<id>`. A preview uses `?preview=<id>` and belongs to exactly one component. Blocks live under `/patterns/<id>`. The examples section contains Studio, record lookup, request recovery and decision review.

Resolve old component and motion hashes to the supported control or the component index. Preserve back, forward, direct loading and valid fragments. Unknown task paths and missing assets must not render an unrelated example.

## Build and boundaries

Use the [guide commands](../../../../apps/guide/README.md) to produce a single served site. The React entry owns navigation, focus restoration, appearance and lazy page loading. Shared behavior belongs in the public SDK. The guide owns layouts, editorial data and simulated task outcomes. A regression fixture lives with its check.

## Acceptance

Check a direct URL, an in-app link and browser history for the same destination. Exercise controls with keyboard and pointer, reduced motion, both appearances and narrow viewports. Check recovery after a failed request. Verify the [source contract](../../../../checks/design-sources.mjs) and [route ownership](../../../../checks/guide-routes.mjs) against the current catalog.

## Hosted route ownership

All interactive pages share one application mount. Compose controls through public entries and rely on the SDK for control state, focus, spacing and surface roles. Guide CSS can position examples, label editorial content and frame artwork. A product must be able to reproduce a control without copying guide CSS.

## Brand book and reference guide

The home identifies Yogurt as OpenBoa’s design system ahead of an expressive text-only title. The original Yogurt artwork has its own field on the cover. Other project marks belong in the smaller family examples. Preserve the company story and brand language. Continue into a restrained manual with readable section titles, logo previews, plain usage instructions, and downloads beside the relevant assets. Use the Yogurt mark in the shared masthead and browser tab. The manual keeps its anchors and the original artwork files.

Use one masthead and one reading rhythm for the reference pages. A component page presents purpose, live specimen, usage guidance, and installation in that order. The template gallery and Studio keep their interactive examples. Use typography and alignment to group information. Reserve raised surfaces for a specimen, a distinct task, or the artwork's intended background.

The palette shows every hue family in one matrix. Align existing lightness numbers across rows and leave unavailable steps empty. Use the shared RadioGroup selection behavior and swatch presentation. Keep the numeric and hexadecimal values available, and let a person copy the selected CSS variable. The family selector changes the selection without filtering the matrix. At narrow widths, scroll the matrix within its own labelled area while keeping the family labels visible.

Verify the title and artwork in the home, its direct download links, the reading and navigation order across reference pages, and the real controls in the palette, component library, templates and Studio. Exercise direct URLs, narrow layouts, both appearances, keyboard selection and clipboard feedback. Check the packaged Web output as well as the built guide.

## Composition calibration

Let previews own their surfaces. A gallery frame identifies the composition and provides space around it, while the components within it demonstrate their packaged geometry. Wide data and workspace previews receive the available width. Keep the two gallery boards and all 64 direct specimens.

In Studio, honor the same shared control and surface roles. The compact conversation layout keeps the transcript and composer reachable with shorter labels that retain their full accessible names, and an item hidden by a filter cannot remain the active target of its adjacent actions without an explicit visible selection. Search results and collections reflect the same fixture changes. Verify these examples without introducing product effects or moving them outside the local fixture boundary.

### Composed screen review

Group compositions by the task they solve. Preserve reading order, keep the preview and its explanation together and verify wide layouts at narrow container widths. The pattern page identifies the components used and offers a reset.

### Studio conversation framing

Use one Studio toolbar for the workspace and the active conversation. Keep the two navigation controls distinguishable by accessible name and preserve conversation actions and history. In a narrow frame, let the toolbar wrap into two groups without compressing the text or touch targets. The transcript, reply context, and composer share a reading width. Keep short transcripts close to the composer and allow long transcripts to scroll without losing the composer or the jump-to-latest action. Keep the inspector focus behavior and the existing fixture boundary.
