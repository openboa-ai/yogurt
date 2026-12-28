# Checks and review

Start at the repository root after `npm ci`. Use `npm run verify:all` for the full sequence, including the SDK build, the web guide and its browser checks.

| Question | Command |
| --- | --- |
| Are documentation links, generated sources, imports, types and package checks current? | `npm run verify` |
| How much JS and CSS does the guide ship? | After the guide build, run `node checks/guide-size.mjs`. An optional directory selects a saved site build. |
| Do the guide paths and preview owners resolve? | `node --test checks/guide-routes.mjs` |
| Can I exercise a published example? | `npm run guide:build`, then `npm run check:web -- web-workflows` |
| Do the task journeys work in the browser? | After the guide build, `npm run test:e2e` |
| Do the core Chromium checks pass? | After the guide build, `npm run check:web:ci` |

[Guide helpers](lib/guide.cjs) open real component and pattern routes. Use an isolated fixture only when a test needs a host condition such as an unusual container or a custom event listener. [Browser helpers](lib/browser-harness.cjs) own the server, browser and fixture bundle. The [web runner](../scripts/run-web-checks.mjs) discovers `web-*.cjs` checks. The guide shell, template and agent family checks have separate verification steps.

[Agent evaluations](evals/README.md) cover plugin workflows with their own fixtures and grading rules.

## Installed consumer journeys

Pin the same candidate SDK in two separate Node consumers (for example, the tagged GitHub Release tarball and a local `npm pack` archive). Install their declared React peers. Run `node checks/installed-guidance.mjs <installed-sdk> <version>` from a clean setup to verify the packaged links, pattern lookup and failure cases.

Run `node checks/web-consumer-journeys.mjs <decision-consumer> <record-consumer> <output-dir>` using Chrome or the configured `YOGURT_BROWSER_CHANNEL`. The runner bundles the [plugin's decision example](../plugins/yogurt/references/examples/review-decision.web.tsx) and the record fixture against the installed dependencies. It blocks network requests and exercises both flows at desktop light and compact dark sizes. The output includes screen captures, consumer pins and observable effects. Compare the states in the [consumer journey contract](../docs/engineering/adoption/U19D-guide-and-evaluate-skills/journeys.md).
