# Checks and review

Run `npm run verify` for fast pre-flight static, AST, dead-code, token, CLI, plugin, and eval verification, `npm run test:e2e` for the `@playwright/test` domain suite (`checks/specs/*.spec.mjs`), `npm run check:web:ci` for the core Chromium regression suite, or `npm run verify:all` to rebuild offline galleries and execute the full browser matrix. Shared browser launch, static site server, and esbuild fixture helpers live in `checks/lib/browser-harness.cjs`. [Agent evaluations](evals/README.md) cover the plugin workflows with their own fixtures and grading rules.

## Installed consumer journeys

Pin the same candidate SDK in two separate Node consumers (for example, the tagged GitHub Release tarball and a local `npm pack` archive). Install their declared React peers. Run `node checks/installed-guidance.mjs <installed-sdk> <version>` from a clean setup to verify the packaged links, pattern lookup and failure cases.

Run `node checks/web-consumer-journeys.mjs <decision-consumer> <record-consumer> <output-dir>` using Chrome or the configured `YOGURT_BROWSER_CHANNEL`. The runner bundles the [plugin's decision example](../plugins/yogurt/references/examples/review-decision.web.tsx) and the record fixture against the installed dependencies. It blocks network requests and exercises both flows at desktop light and compact dark sizes. The output includes screen captures, consumer pins and observable effects. Compare the states in the [consumer journey contract](../docs/engineering/adoption/U19D-guide-and-evaluate-skills/journeys.md).
