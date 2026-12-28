# Yogurt web guide

The guide is a consumer of the public SDK. Use the same page to learn an interaction, reproduce a defect and verify a fix.

## Run locally

From the repository root, run `npm ci` and `npm run guide:dev`. Open the URL printed by Vite. To rehearse the shipped site, run `npm run guide:build` followed by `npm run guide:preview`. Both build commands prepare the SDK first.

## Where to change a page

| What someone needs | Route | Source |
| --- | --- | --- |
| Identify a mark or avatar | `/`, `/agents` | [Brand](src/brand/) and [agent family](src/agents/) |
| Choose a token or find adoption guidance | `/tokens`, `/library`, `/emoji`, `/adoption`, `/playbook` | [Reference pages](src/guides/) |
| Try one control in context | `/components/<id>` | [Catalog and previews](src/components/) |
| Combine controls | `/patterns/<id>` | [Pattern pages](src/patterns/) |
| Finish a task and recover from an error | `/examples` | [Workflows and Studio](src/examples/) |

[Page definitions](guide-routes.mjs) describe paths and aliases. [The entry point](src/main.tsx) mounts the shell and loads each section. Keep a component's behavior in the [SDK](../../packages/web/README.md). The guide supplies sample data and page layout. [Specimens](src/examples/specimens/) demonstrate individual controls and recipes. [Templates](src/examples/templates/) show full layouts. [Workflows](src/examples/workflows/) and [Studio](src/examples/studio/) exercise complete tasks. See [how to publish a working example](../../docs/how-to/add-an-example.md).

## Browser bundles

Load core styles with the shell. Import agent-kit styles in the sections that display those controls. Keep search, Studio and unrelated examples behind their own imports. When changing a shared import, compare the files fetched on a cold visit to the home page, a control and a workflow. Run `node checks/guide-size.mjs` after the build to compare the complete JS and CSS output with cold visits in fresh browser contexts. Each route counts distinct local JS, CSS and JSON files. The report gives raw bytes and the sum of each file compressed with gzip level 9. Fonts, artwork and HTTP overhead are excluded.

The guide groups shared dependencies by SDK exports and usage across routes. Keep the catalog overview independent from interactive studies. Action previews use the controls already on the page. Load additional previews only when selected.

The [browser build](tooling/browser-build.mjs) handles client directives only for the guide. Installed SDK modules retain their client boundaries. The emoji page expands a compact index on demand. The [guide tests](../../checks/guide-routes.mjs) compare it with the complete downloadable catalog.

## Hosting

[Build tooling](tooling/) stages the Vite application and shared assets under `site/`. Serve this directory over HTTP with the route rules in [the runtime specification](../../docs/engineering/guidance/vite-guide/spec.md). Treat `site/` and `.vite-guide/` as disposable outputs. No second HTML build is needed for tests.

Run `npm run verify:all` from the repository root. See [checks and review](../../checks/README.md) for narrower checks.
